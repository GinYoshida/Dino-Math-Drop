import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { SpinoCharacter } from "@/components/game/SpinoCharacter";
import { FallingItem } from "@/components/game/FallingItem";
import { useSubmitScore, useScores } from "@/hooks/use-scores";
import { Trophy, RefreshCw, ChevronLeft, Volume2, VolumeX, Music, Home } from "lucide-react";
import { Card } from "@/components/ui/card";

// Game Constants
const GAME_WIDTH_PCT = 100;
const SPINO_WIDTH_PCT = 15; // Approximate width of character hit box
const FALL_SPEED_BASE = 0.3; // Speed increment per frame
const SPAWN_RATE_MS = 2000;
const MAX_FALL_ITEMS = 5;

type GameState = "menu" | "playing" | "gameover";
type MathMode = "addition" | "subtraction";

interface Item {
  id: number;
  value: number;
  x: number;
  y: number;
}

export default function Game() {
  const [_, setLocation] = useLocation();
  const [gameState, setGameState] = useState<GameState>("menu");
  const [mode, setMode] = useState<MathMode>("addition");
  const [score, setScore] = useState(0);
  const [spinoX, setSpinoX] = useState(50);
  const [items, setItems] = useState<Item[]>([]);
  const [targetNumber, setTargetNumber] = useState(10);
  const [spinoNumber, setSpinoNumber] = useState(5);
  const [playerName, setPlayerName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requestRef = useRef<number>();
  const lastSpawnTime = useRef<number>(0);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  
  const submitScore = useSubmitScore();
  const { data: scores } = useScores();

  // --- Game Logic ---

  const generateProblem = useCallback(() => {
    // Logic to generate solvable math problems
    if (mode === "addition") {
      // Target = SpinoNum + FallingNum
      // E.g. Target 10, Spino 4, Need 6
      const newTarget = Math.floor(Math.random() * 15) + 5; // 5 to 19
      const newSpinoNum = Math.floor(Math.random() * (newTarget - 1)) + 1; // 1 to Target-1
      setTargetNumber(newTarget);
      setSpinoNumber(newSpinoNum);
    } else {
      // Subtraction: Target = SpinoNum - FallingNum
      // E.g. Target 3, Spino 8, Need 5
      const newTarget = Math.floor(Math.random() * 10) + 1; // 1 to 10
      const newSpinoNum = newTarget + Math.floor(Math.random() * 9) + 1; // Target + (1 to 9)
      setTargetNumber(newTarget);
      setSpinoNumber(newSpinoNum);
    }
  }, [mode]);

  const spawnItem = useCallback(() => {
    const id = Date.now();
    let value: number;
    
    // 40% chance to spawn the correct answer
    const needsCorrectAnswer = Math.random() < 0.4;
    
    if (needsCorrectAnswer) {
      if (mode === "addition") {
        value = targetNumber - spinoNumber;
      } else {
        value = spinoNumber - targetNumber;
      }
    } else {
      // Random distractor
      value = Math.floor(Math.random() * 9) + 1;
      // Prevent accidental correct answer
      const correct = mode === "addition" ? targetNumber - spinoNumber : spinoNumber - targetNumber;
      if (value === correct) value = value + 1;
    }

    const x = Math.random() * (90 - 10) + 10; // Keep within 10%-90% bounds
    
    setItems(prev => [...prev, { id, value, x, y: -10 }]);
  }, [mode, targetNumber, spinoNumber]);

  const gameLoop = useCallback((time: number) => {
    if (gameState !== "playing") return;

    // Spawn items
    if (time - lastSpawnTime.current > SPAWN_RATE_MS && items.length < MAX_FALL_ITEMS) {
      spawnItem();
      lastSpawnTime.current = time;
    }

    // Update items
    setItems(prevItems => {
      const nextItems: Item[] = [];
      let collisionDetected = false;
      let hitValue = 0;

      prevItems.forEach(item => {
        // Fall down
        item.y += FALL_SPEED_BASE + (score * 0.01); // Speed up slightly with score

        // Check collision with ground
        if (item.y > 90) {
          // Missed item logic could go here
          return; // Remove item
        }

        // Check collision with Spino
        // Simple AABB collision detection in % coordinates
        const hitY = item.y > 75 && item.y < 95; // Vertical hit zone
        const hitX = Math.abs(item.x - spinoX) < SPINO_WIDTH_PCT / 1.5; // Horizontal hit zone

        if (hitY && hitX) {
          collisionDetected = true;
          hitValue = item.value;
          // Don't add to nextItems (remove it)
        } else {
          nextItems.push(item);
        }
      });

      if (collisionDetected) {
        handleCollision(hitValue);
      }

      return nextItems;
    });

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, items, spinoX, score, spawnItem]);

  const handleCollision = (value: number) => {
    let isCorrect = false;
    
    if (mode === "addition") {
      if (spinoNumber + value === targetNumber) isCorrect = true;
    } else {
      if (spinoNumber - value === targetNumber) isCorrect = true;
    }

    if (isCorrect) {
      // Correct!
      setScore(s => s + 10);
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.8, x: spinoX / 100 },
        colors: ['#22c55e', '#fbbf24']
      });
      generateProblem(); // New problem immediately
    } else {
      // Wrong! Game Over
      endGame();
    }
  };

  const startGame = (selectedMode: MathMode) => {
    setMode(selectedMode);
    setScore(0);
    setItems([]);
    setSpinoX(50);
    setGameState("playing");
    generateProblem();
    lastSpawnTime.current = performance.now();
  };

  const endGame = () => {
    setGameState("gameover");
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  };

  const handleInput = (clientX: number) => {
    if (gameState !== "playing" || !gameAreaRef.current) return;
    
    const rect = gameAreaRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const pct = (x / rect.width) * 100;
    
    // Clamp between 5 and 95
    const clamped = Math.max(5, Math.min(95, pct));
    setSpinoX(clamped);
  };

  // --- Effects ---

  useEffect(() => {
    if (gameState === "playing") {
      requestRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, gameLoop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== "playing") return;
      
      if (e.key === "ArrowLeft") {
        setSpinoX(prev => Math.max(5, prev - 5));
      } else if (e.key === "ArrowRight") {
        setSpinoX(prev => Math.min(95, prev + 5));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState]);


  // --- Render Helpers ---

  const handleSubmitScore = async () => {
    if (!playerName.trim()) return;
    setIsSubmitting(true);
    try {
      await submitScore.mutateAsync({ playerName, score });
      setPlayerName("");
      // Could show toast success here
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body overflow-hidden flex flex-col items-center">
      
      {/* Header / HUD */}
      <div className="w-full max-w-4xl px-4 py-4 flex justify-between items-center z-50">
        <div className="flex items-center gap-2">
          {gameState !== "menu" && (
            <Button variant="ghost" size="icon" onClick={() => setGameState("menu")}>
              <Home className="w-6 h-6 text-primary" />
            </Button>
          )}
          <h1 className="text-2xl font-display text-primary hidden sm:block">
            Spino Math Drop
          </h1>
        </div>
        
        {gameState === "playing" && (
          <div className="flex gap-6 items-center bg-white/80 backdrop-blur-sm px-6 py-2 rounded-full shadow-sm border border-primary/20">
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-muted-foreground uppercase">Target</span>
              <span className="text-3xl font-display text-accent leading-none">{targetNumber}</span>
            </div>
            
            <div className="h-8 w-px bg-border"></div>
            
            <div className="flex flex-col items-center">
              <span className="text-xs font-bold text-muted-foreground uppercase">Score</span>
              <span className="text-2xl font-mono text-primary leading-none">{score}</span>
            </div>
          </div>
        )}
        
        <div className="w-10"></div> {/* Spacer for balance */}
      </div>

      {/* Main Game Area */}
      <div 
        ref={gameAreaRef}
        className="relative flex-1 w-full max-w-4xl bg-gradient-to-b from-sky-100 to-green-100 border-x-4 border-primary/10 shadow-2xl overflow-hidden cursor-crosshair touch-none"
        onMouseMove={(e) => handleInput(e.clientX)}
        onTouchMove={(e) => handleInput(e.touches[0].clientX)}
        onClick={(e) => handleInput(e.clientX)}
      >
        {/* Background Elements */}
        <div className="absolute bottom-0 w-full h-24 bg-[url('https://images.unsplash.com/photo-1548685913-fe6678babe8d?auto=format&fit=crop&q=80')] bg-repeat-x bg-contain opacity-20 pointer-events-none"></div>
        {/* Descriptive comment: Abstract jungle/leaves texture for ground */}

        {/* Game State: Menu */}
        <AnimatePresence>
          {gameState === "menu" && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-white/60 backdrop-blur-md p-6"
            >
              <div className="text-center max-w-md space-y-8">
                <div>
                  <h1 className="text-5xl md:text-7xl font-display text-primary drop-shadow-sm mb-2 transform -rotate-2">
                    Spino Math
                  </h1>
                  <h2 className="text-2xl font-bold text-secondary-foreground">Dino Drop Adventure</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <Button 
                    variant="game" 
                    className="bg-sky-400 border-sky-500 shadow-[0_6px_0_0_rgb(14,165,233)] hover:shadow-[0_8px_0_0_rgb(14,165,233)]"
                    onClick={() => startGame("addition")}
                  >
                    Addition (+)
                  </Button>
                  <Button 
                    variant="game" 
                    className="bg-rose-400 border-rose-500 shadow-[0_6px_0_0_rgb(244,63,94)] hover:shadow-[0_8px_0_0_rgb(244,63,94)]"
                    onClick={() => startGame("subtraction")}
                  >
                    Subtraction (-)
                  </Button>
                </div>

                <Card className="p-6 bg-white/90 border-2 border-primary/20 shadow-lg">
                  <div className="flex items-center gap-2 mb-4 text-primary font-bold">
                    <Trophy className="w-5 h-5" />
                    <span>Top Paleontologists</span>
                  </div>
                  <div className="space-y-2">
                    {scores?.slice(0, 3).map((s, i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <span className="font-semibold text-foreground/80">{i+1}. {s.playerName}</span>
                        <span className="font-mono font-bold text-accent">{s.score}</span>
                      </div>
                    ))}
                    {(!scores || scores.length === 0) && (
                      <p className="text-muted-foreground text-sm italic">No scores yet. Be the first!</p>
                    )}
                  </div>
                </Card>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Game State: Playing */}
        {gameState === "playing" && (
          <>
            <div className="absolute top-4 left-0 w-full text-center pointer-events-none">
              <span className="inline-block px-4 py-1 rounded-full bg-white/50 text-sm font-bold text-muted-foreground uppercase tracking-widest backdrop-blur-sm">
                {mode === "addition" ? "Addition Mode" : "Subtraction Mode"}
              </span>
            </div>

            {items.map(item => (
              <FallingItem key={item.id} {...item} />
            ))}
            
            <SpinoCharacter x={spinoX} holdingNumber={spinoNumber} />
          </>
        )}

        {/* Game State: Game Over */}
        <AnimatePresence>
          {gameState === "gameover" && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-primary text-center space-y-6"
              >
                <div>
                  <h2 className="text-4xl font-display text-destructive mb-2">Game Over!</h2>
                  <p className="text-muted-foreground">The math was too fierce.</p>
                </div>

                <div className="py-4 bg-secondary/10 rounded-2xl">
                  <span className="block text-sm font-bold text-muted-foreground uppercase">Final Score</span>
                  <span className="text-6xl font-display text-primary">{score}</span>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-medium text-left block pl-1">Save your score</label>
                  <div className="flex gap-2">
                    <input 
                      className="flex-1 rounded-xl border-2 border-border px-4 py-2 font-display focus:outline-none focus:border-primary transition-colors"
                      placeholder="Your Name"
                      maxLength={10}
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                    />
                    <Button 
                      onClick={handleSubmitScore} 
                      disabled={isSubmitting || !playerName}
                      className="rounded-xl"
                    >
                      {isSubmitting ? "Saving..." : "Save"}
                    </Button>
                  </div>
                </div>

                <div className="pt-4 flex gap-3 justify-center">
                  <Button variant="outline" onClick={() => setGameState("menu")} className="rounded-xl border-2">
                    <Home className="w-4 h-4 mr-2" /> Menu
                  </Button>
                  <Button onClick={() => startGame(mode)} className="rounded-xl">
                    <RefreshCw className="w-4 h-4 mr-2" /> Play Again
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
      </div>
      
      {/* Footer Instructions */}
      <div className="mt-4 text-center text-sm text-muted-foreground max-w-lg px-4">
        <p className="hidden md:block">Use <strong>Arrow Keys</strong> or <strong>Mouse</strong> to move.</p>
        <p className="md:hidden"><strong>Drag</strong> to move the Spinosaurus.</p>
        <p className="mt-1 opacity-70">
          Solve: <span className="font-mono bg-secondary/20 px-1 rounded">Spino# {mode === "addition" ? "+" : "-"} Falling# = Target</span>
        </p>
      </div>
    </div>
  );
}
