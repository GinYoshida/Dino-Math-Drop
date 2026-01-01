import { useState, useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useScores, useSubmitScore } from "@/hooks/use-scores";
import { SpinoCharacter } from "@/components/SpinoCharacter";
import { FallingItem } from "@/components/FallingItem";
import { GameHUD } from "@/components/GameHUD";
import { Slider } from "@/components/ui/slider";
import { Play, Settings, Trophy, RotateCcw, Volume2, VolumeX, Heart, Globe, LogIn, LogOut, User } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { playSuccessSound, playErrorSound, playGainLifeSound, playLoseLifeSound } from "@/utils/soundEffects";
import { playGameNarration, getLanguageLabel } from "@/utils/speechUtils";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// === TYPES ===
type GameState = "start" | "playing" | "paused" | "gameover";
type MathOp = "addition" | "subtraction";
type Language = "ja" | "en";

interface Item {
  id: number;
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
  value: number;
}

interface Feedback {
  message: string;
  type: "success" | "error";
  id: number;
}

// === CONSTANTS ===
const SPAWN_RATE_MS = 3750;
const ITEM_SIZE_PERCENT = 10; // Approx width of item in %
const PLAYER_Y_PERCENT = 80; // Where the player hit box is
const BASE_SPEED = 0.05; // Vertical % per frame

export default function Game() {
  // === STATE ===
  const [gameState, setGameState] = useState<GameState>("start");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState<MathOp>("addition");
  const [targetNumber, setTargetNumber] = useState(10);
  const [playerHolding, setPlayerHolding] = useState(5);
  const [items, setItems] = useState<Item[]>([]);
  const [playerX, setPlayerX] = useState(50);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isHurt, setIsHurt] = useState(false);
  const [isHappy, setIsHappy] = useState(false);
  
  // Settings
  const [baseSpeed, setBaseSpeed] = useState(0.2); // 0.1 to 1.0 multiplier
  const [speedLevel, setSpeedLevel] = useState(1);
  const [consecutiveClears, setConsecutiveClears] = useState(0);
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem("gameLanguage");
    return (saved as Language) || "ja";
  });
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Refs for game loop to avoid stale closures
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>();
  const lastSpawnRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // High Score Logic
  const { data: highScores } = useScores();
  const submitScore = useSubmitScore();
  const [playerName, setPlayerName] = useState("");
  
  // Auth
  const { user, isLoading: authLoading, isAuthenticated, logout } = useAuth();
  
  // Auto-fill player name from logged in user
  useEffect(() => {
    if (user && !playerName) {
      const displayName = user.firstName || user.email?.split("@")[0] || "";
      setPlayerName(displayName);
    }
  }, [user, playerName]);

  // === GAME LOGIC HELPERS ===

  // Calculate speed based on slider setting + in-game progression
  const getSpeed = useCallback(() => {
    // Slower base speed as requested, multiplied by user setting slider
    // + gradual increase based on speedLevel (every 5 clears)
    const progressionMultiplier = 1 + (speedLevel - 1) * 0.1;
    return BASE_SPEED * baseSpeed * progressionMultiplier;
  }, [baseSpeed, speedLevel]);

  const generateTargetAndHolding = useCallback((op: MathOp, isFirstLevel: boolean = false) => {
    if (op === "addition") {
      // First level: max 9, Subsequent levels: max 20
      if (isFirstLevel) {
        const target = Math.floor(Math.random() * 5) + 5; // 5-9
        const holding = Math.floor(Math.random() * (target - 1)) + 1;
        return { target, holding };
      } else {
        const target = Math.floor(Math.random() * 11) + 10; // 10-20
        const holding = Math.floor(Math.random() * (target - 1)) + 1;
        return { target, holding };
      }
    } else {
      const target = Math.floor(Math.random() * 9) + 1; // 1-9
      const holding = Math.floor(Math.random() * 10) + target + 1; // target+1 to target+10
      return { target, holding };
    }
  }, []);

  const spawnItem = useCallback(() => {
    const neededValue = level === "addition" 
      ? targetNumber - playerHolding 
      : playerHolding - targetNumber;
    
    // 40% chance to spawn correct item
    const isCorrect = Math.random() < 0.4;
    let value = isCorrect 
      ? neededValue 
      : Math.floor(Math.random() * 10) + 1;
      
    // Ensure we don't accidentally spawn correct item if !isCorrect
    if (!isCorrect && value === neededValue) {
      value = value + 1;
    }

    const newItem: Item = {
      id: Date.now(),
      x: Math.random() * 80 + 10, // 10% - 90%
      y: -10,
      value
    };
    
    setItems(prev => [...prev, newItem]);
  }, [level, targetNumber, playerHolding]);

  const handleCorrectCatch = () => {
    setIsHappy(true);
    setTimeout(() => setIsHappy(false), 500);
    
    if (soundEnabled) {
      playSuccessSound();
      playGainLifeSound();
    }
    
    setScore(s => s + 10);
    
    // Life logic: +1 life if < 3
    setLives(prev => Math.min(prev + 1, 3));

    // Speed progression
    setConsecutiveClears(prev => {
      const next = prev + 1;
      if (next % 5 === 0) {
        setSpeedLevel(lvl => Math.min(lvl + 1, 5)); // Cap at 5 levels
        setFeedback({ message: "SPEED UP!", type: "success", id: Date.now() });
      }
      return next;
    });

    // Level progression
    if (Math.random() > 0.7) {
      setLevel(l => l === "addition" ? "subtraction" : "addition");
    }

    // New numbers
    const nextOp = Math.random() > 0.5 ? "addition" : "subtraction";
    const { target, holding } = generateTargetAndHolding(nextOp, false);
    setLevel(nextOp);
    setTargetNumber(target);
    setPlayerHolding(holding);
    
    // Clear items to prevent double catches
    setItems([]);
  };

  const handleWrongCatch = (caughtValue: number) => {
    setIsHurt(true);
    setTimeout(() => setIsHurt(false), 500);
    
    if (soundEnabled) {
      playErrorSound();
      playLoseLifeSound();
    }
    
    // Calculate actual sum for feedback
    let result = 0;
    let operator = "+";
    if (level === "addition") {
      result = playerHolding + caughtValue;
      operator = "+";
    } else {
      result = playerHolding - caughtValue;
      operator = "-";
    }

    setFeedback({
      message: `Oops! ${playerHolding} ${operator} ${caughtValue} = ${result}`,
      type: "error",
      id: Date.now()
    });

    setLives(prev => {
      const newLives = prev - 1;
      if (newLives <= 0) {
        endGame();
      }
      return newLives;
    });
  };

  const endGame = () => {
    setGameState("gameover");
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ef4444', '#f59e0b'] // Sad colors? Or just boom.
    });
  };

  // === GAME LOOP ===
  const gameLoop = (time: number) => {
    if (gameState !== "playing") return;

    if (!lastTimeRef.current) lastTimeRef.current = time;
    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    // Spawn logic
    if (time - lastSpawnRef.current > SPAWN_RATE_MS / (1 + (speedLevel * 0.1))) {
      spawnItem();
      lastSpawnRef.current = time;
    }

    // Move items & Collision
    setItems(prevItems => {
      const nextItems: Item[] = [];
      const speed = getSpeed() * deltaTime;

      prevItems.forEach(item => {
        const nextY = item.y + speed;

        // Collision Check
        // Player Y is approx 85%. Item hitbox center is item.x, item.y
        // Player X is playerX
        // Simple circle/box collision
        const hitY = nextY > PLAYER_Y_PERCENT - 5 && nextY < PLAYER_Y_PERCENT + 5;
        const hitX = Math.abs(item.x - playerX) < ITEM_SIZE_PERCENT; // Generous hit box

        if (hitY && hitX) {
          // HIT!
          const needed = level === "addition" 
            ? targetNumber - playerHolding 
            : playerHolding - targetNumber;
            
          if (item.value === needed) {
            handleCorrectCatch();
          } else {
            handleWrongCatch(item.value);
          }
          // Remove item
          return; 
        }

        // Remove if off screen
        if (nextY < 110) {
          nextItems.push({ ...item, y: nextY });
        }
      });

      return nextItems;
    });

    requestRef.current = requestAnimationFrame(gameLoop);
  };

  useEffect(() => {
    if (gameState === "playing") {
      requestRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, level, targetNumber, playerHolding, playerX, speedLevel, baseSpeed]);

  // === INPUT HANDLERS ===
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== "playing") return;
      if (e.key === "ArrowLeft") setPlayerX(x => Math.max(x - 5, 5));
      if (e.key === "ArrowRight") setPlayerX(x => Math.min(x + 5, 95));
    };

    const handleMouseMove = (e: MouseEvent | TouchEvent) => {
        if (gameState !== "playing" || !containerRef.current) return;
        
        let clientX;
        if ('touches' in e) {
            clientX = e.touches[0].clientX;
        } else {
            clientX = (e as MouseEvent).clientX;
        }

        const rect = containerRef.current.getBoundingClientRect();
        const x = ((clientX - rect.left) / rect.width) * 100;
        setPlayerX(Math.max(5, Math.min(95, x)));
    };

    window.addEventListener("keydown", handleKeyDown);
    // Only attach mouse/touch listeners to the container to prevent global scrolling issues
    const container = containerRef.current;
    if (container) {
        container.addEventListener("mousemove", handleMouseMove);
        container.addEventListener("touchmove", handleMouseMove);
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (container) {
          container.removeEventListener("mousemove", handleMouseMove);
          container.removeEventListener("touchmove", handleMouseMove);
      }
    };
  }, [gameState]);


  // === INITIALIZATION ===
  const startGame = () => {
    setScore(0);
    setLives(3);
    setSpeedLevel(1);
    setItems([]);
    setFeedback(null);
    setConsecutiveClears(0);
    
    // Setup first level
    const { target, holding } = generateTargetAndHolding("addition", true);
    setLevel("addition");
    setTargetNumber(target);
    setPlayerHolding(holding);
    
    // Play narration
    if (soundEnabled) {
      playGameNarration(language);
    }
    
    setGameState("playing");
  };

  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim()) return;
    
    try {
      await submitScore.mutateAsync({
        playerName,
        score
      });
      // Could show toast or something, but list updates automatically
    } catch (err) {
      console.error(err);
    }
  };

  // === RENDER ===
  return (
    <div className="relative w-full h-screen overflow-hidden bg-background font-body select-none" ref={containerRef}>
      
      {/* BACKGROUND DECORATIONS */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-[url('https://pixabay.com/get/g4180d12535cf30441c8e64c407d81bf29e7132f15e7f69468fde65f683a5b79d38491c06ebfc4aec5465cc85c32408e14f68a8c0b3985ed64c9774ca745327f7_1280.jpg')] bg-cover bg-bottom opacity-20 pointer-events-none" />
      {/* Descriptive comment: Abstract jungle texture for bottom ground */}
      <div className="absolute inset-0 pointer-events-none opacity-50">
        <div className="absolute top-10 left-10 text-primary/10 text-9xl">🦕</div>
        <div className="absolute top-1/2 right-10 text-secondary/10 text-9xl">🦖</div>
      </div>


      {/* GAME LAYER */}
      <AnimatePresence>
        {gameState === "playing" && (
          <>
            <GameHUD 
              score={score} 
              lives={lives} 
              level={level} 
              targetNumber={targetNumber} 
              onPause={() => setGameState("paused")}
              speedLevel={speedLevel}
              language={language}
            />

            {/* Falling Items */}
            {items.map(item => {
                const neededValue = level === "addition" 
                    ? targetNumber - playerHolding 
                    : playerHolding - targetNumber;
                // Show guide on the correct item if score is 0 (Tutorial)
                const showGuide = score === 0 && item.value === neededValue;

                return (
                    <FallingItem 
                        key={item.id} 
                        x={item.x} 
                        y={item.y} 
                        value={item.value} 
                        showGuide={showGuide}
                    />
                );
            })}

            {/* Feedback Popup */}
            {feedback && (
              <motion.div
                key={feedback.id}
                initial={{ opacity: 0, y: 50, scale: 0.5 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className={`absolute top-1/3 left-1/2 -translate-x-1/2 px-6 py-4 rounded-2xl shadow-xl border-4 z-50 text-center
                  ${feedback.type === 'error' ? 'bg-white border-red-400 text-red-600' : 'bg-white border-green-400 text-green-600'}
                `}
              >
                <div className="text-xl font-bold font-display">{feedback.message}</div>
              </motion.div>
            )}

            {/* Player */}
            <SpinoCharacter 
              holdingNumber={playerHolding} 
              xPosition={playerX} 
              isHurt={isHurt} 
              isHappy={isHappy} 
            />
          </>
        )}
      </AnimatePresence>

      {/* START SCREEN */}
      {gameState === "start" && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-primary text-center relative overflow-hidden"
          >
            {/* Decoration */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-secondary/30 rounded-full" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-primary/30 rounded-full" />
            
            {/* Settings & Auth */}
            <div className="absolute top-4 right-4 flex gap-2 z-50" style={{ pointerEvents: "auto" }}>
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const newLang = language === "en" ? "ja" : "en";
                  setLanguage(newLang);
                  localStorage.setItem("gameLanguage", newLang);
                }}
                title={`Current: ${getLanguageLabel(language)}`}
                data-testid="button-language"
              >
                <Globe className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSoundEnabled(!soundEnabled);
                }}
                data-testid="button-sound-toggle"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
            </div>
            
            {/* Auth Section */}
            <div className="absolute top-4 left-4 z-50" style={{ pointerEvents: "auto" }}>
              {authLoading ? (
                <div className="w-8 h-8 rounded-full bg-slate-200 animate-pulse" />
              ) : isAuthenticated && user ? (
                <div className="flex items-center gap-2">
                  <Avatar className="w-8 h-8 border-2 border-primary/20">
                    <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || "User"} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {user.firstName?.[0] || user.email?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      logout();
                    }}
                    data-testid="button-logout"
                  >
                    <LogOut className="w-3 h-3 mr-1" />
                    {language === "ja" ? "ログアウト" : "Logout"}
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = "/api/login";
                  }}
                  data-testid="button-login"
                >
                  <LogIn className="w-3 h-3 mr-1" />
                  {language === "ja" ? "ログイン" : "Login"}
                </Button>
              )}
            </div>

            <h1 className="text-5xl font-display text-primary mb-2 tracking-tight drop-shadow-sm">
              Spino Math Drop
            </h1>
            <p className="text-muted-foreground mb-8 text-lg">{language === "ja" ? "スピノをサポートして数字をキャッチ！" : "Help Spino catch the right numbers!"}</p>

            <div className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-xl border-2 border-slate-100">
                <label className="text-sm font-bold text-slate-500 mb-2 block uppercase tracking-wide">
                  {language === "ja" ? "おちるはやさ" : "Falling Speed"}
                </label>
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-400">{language === "ja" ? "遅い" : "Slow"}</span>
                  <Slider 
                    defaultValue={[baseSpeed]} 
                    min={0.2} 
                    max={1.5} 
                    step={0.1} 
                    onValueChange={([val]) => setBaseSpeed(val)}
                    className="flex-1"
                  />
                  <span className="text-xs font-bold text-slate-400">{language === "ja" ? "速い" : "Fast"}</span>
                </div>
              </div>

              {isAuthenticated ? (
                <Button 
                  size="lg" 
                  className="w-full text-xl h-16 rounded-2xl shadow-orange-200 shadow-lg bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 border-b-4 border-orange-700 active:border-b-0 active:translate-y-1 transition-all"
                  onClick={startGame}
                  data-testid="button-start-game"
                >
                  <Play className="mr-2 w-6 h-6 fill-current" />
                  {language === "ja" ? "ゲーム開始" : "START GAME"}
                </Button>
              ) : (
                <Button 
                  size="lg" 
                  className="w-full text-xl h-16 rounded-2xl shadow-orange-200 shadow-lg bg-gradient-to-r from-primary to-primary/90 border-b-4 border-primary/70 active:border-b-0 active:translate-y-1 transition-all"
                  onClick={() => window.location.href = "/api/login"}
                  data-testid="button-login-to-play"
                >
                  <LogIn className="mr-2 w-6 h-6" />
                  {language === "ja" ? "ログインして遊ぶ" : "LOGIN TO PLAY"}
                </Button>
              )}
            </div>
            
            <div className="mt-8 pt-6 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-400 uppercase mb-4">{language === "ja" ? "遊び方" : "How to Play"}</h3>
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">+</div>
                  <span>{language === "ja" ? "足し算" : "Add"}</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-lg">-</div>
                  <span>{language === "ja" ? "引き算" : "Subtract"}</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded bg-red-100 flex items-center justify-center text-red-600 font-bold text-lg">
                    <Heart className="w-4 h-4 fill-current" />
                  </div>
                  <span>{language === "ja" ? "ライフ3" : "3 Lives"}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* PAUSE MENU */}
      {gameState === "paused" && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
           <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center">
             <h2 className="text-3xl font-display text-slate-800 mb-6">{language === "ja" ? "一時停止" : "Paused"}</h2>
             <div className="flex flex-col gap-3">
               <Button onClick={() => setGameState("playing")} size="lg" data-testid="button-resume">{language === "ja" ? "再開" : "Resume"}</Button>
               <Button variant="outline" onClick={() => setGameState("start")} data-testid="button-quit">{language === "ja" ? "メニューに戻る" : "Quit to Menu"}</Button>
             </div>
           </div>
        </div>
      )}

      {/* GAME OVER SCREEN */}
      {gameState === "gameover" && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border-4 border-white my-8"
          >
            <div className="text-center mb-8">
              <div className="text-6xl mb-2">🦖</div>
              <h2 className="text-4xl font-display text-slate-800 mb-1">{language === "ja" ? "ゲームオーバー！" : "Game Over!"}</h2>
              <div className="text-slate-500">{language === "ja" ? "スコア" : "You scored"}</div>
              <div className="text-6xl font-display text-primary my-2 drop-shadow-md">{score}</div>
            </div>

            <form onSubmit={handleScoreSubmit} className="mb-8 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">{language === "ja" ? "スコアを保存" : "Save your score"}</label>
              <div className="flex gap-2">
                <input
                  autoFocus
                  className="flex-1 px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-primary focus:outline-none font-bold text-slate-700 bg-white"
                  placeholder={language === "ja" ? "あなたの名前" : "Your Name"}
                  maxLength={10}
                  value={playerName}
                  onChange={e => setPlayerName(e.target.value)}
                  data-testid="input-player-name"
                />
                <Button type="submit" disabled={submitScore.isPending || submitScore.isSuccess} data-testid="button-save-score">
                  {submitScore.isSuccess ? (language === "ja" ? "保存済み!" : "Saved!") : (language === "ja" ? "保存" : "Save")}
                </Button>
              </div>
            </form>

            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <h3 className="text-lg font-bold text-slate-700">{language === "ja" ? "ランキング" : "Leaderboard"}</h3>
              </div>
              <div className="bg-slate-50 rounded-xl overflow-hidden border border-slate-100 max-h-48 overflow-y-auto scrollbar-thin">
                {highScores?.map((s, i) => (
                  <div key={s.id} className={`flex justify-between px-4 py-3 border-b border-slate-100 last:border-0 ${s.score === score && s.playerName === playerName ? "bg-yellow-50" : ""}`}>
                    <div className="flex items-center gap-3">
                      <span className={`font-mono text-sm w-6 ${i < 3 ? "text-yellow-600 font-bold" : "text-slate-400"}`}>#{i + 1}</span>
                      <span className="font-bold text-slate-700">{s.playerName}</span>
                    </div>
                    <span className="font-mono text-primary font-bold">{s.score}</span>
                  </div>
                ))}
                {!highScores?.length && (
                  <div className="p-4 text-center text-slate-400 text-sm">{language === "ja" ? "まだスコアがありません。最初になってね！" : "No scores yet. Be the first!"}</div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <Button 
                onClick={startGame} 
                className="w-full h-14 text-lg rounded-xl"
                variant="default"
                data-testid="button-play-again"
              >
                <RotateCcw className="mr-2 w-5 h-5" />
                {language === "ja" ? "もう一度遊ぶ" : "Play Again"}
              </Button>
              <Button 
                onClick={() => setGameState("start")} 
                className="w-full"
                variant="outline"
                data-testid="button-back-to-start"
              >
                {language === "ja" ? "スタート画面に戻る" : "Back to Start"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
