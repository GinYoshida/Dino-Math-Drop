import { Heart, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface GameHUDProps {
  score: number;
  lives: number;
  level: 'addition' | 'subtraction';
  targetNumber: number;
  onPause: () => void;
  speedLevel: number;
  language?: 'ja' | 'en';
}

export function GameHUD({ score, lives, level, targetNumber, onPause, speedLevel, language = 'en' }: GameHUDProps) {
  return (
    <div className="absolute top-0 left-0 w-full p-4 z-40 flex justify-between items-start pointer-events-none">
      {/* Left: Score & Lives */}
      <div className="flex flex-col gap-2 pointer-events-auto">
        <div className="bg-white/90 backdrop-blur-sm p-3 rounded-2xl border-2 border-primary/20 shadow-sm flex items-center gap-4">
          <div>
            <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">{language === "ja" ? "スコア" : "Score"}</div>
            <div className="text-2xl font-display text-primary">{score}</div>
          </div>
          <div className="h-8 w-px bg-border" />
          <div>
            <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">{language === "ja" ? "ライフ" : "Lives"}</div>
            <div className="flex gap-1 mt-1">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: i < lives ? 1 : 0.8, opacity: i < lives ? 1 : 0.3 }}
                >
                  <Heart 
                    className={`w-6 h-6 ${i < lives ? "fill-red-500 text-red-600" : "fill-gray-300 text-gray-400"}`} 
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Speed Indicator */}
        <div className="bg-black/10 backdrop-blur-sm px-3 py-1 rounded-full inline-flex items-center gap-2 w-fit">
          <span className="text-[10px] font-bold uppercase text-foreground/70">{language === "ja" ? "スピード" : "Speed Lvl"} {speedLevel}</span>
          <div className="flex gap-0.5 h-1.5">
            {[...Array(5)].map((_, i) => (
              <div 
                key={i} 
                className={`w-3 rounded-full ${i < speedLevel ? 'bg-accent' : 'bg-black/20'}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Center: Target Objective */}
      <div className="absolute left-1/2 -translate-x-1/2 top-4">
        <div className="bg-white shadow-lg border-b-4 border-slate-200 px-8 py-3 rounded-xl flex flex-col items-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">{language === "ja" ? "目標" : "Target"}</span>
          <span className="text-4xl font-display text-slate-800 animate-bounce-subtle">
            {targetNumber}
          </span>
          <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded mt-1 ${
            level === 'addition' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
          }`}>
            {level === 'addition' ? (language === "ja" ? "足し算 (+)" : "Addition (+)") : (language === "ja" ? "引き算 (-)" : "Subtraction (-)")}
          </span>
        </div>
      </div>

      {/* Right: Pause */}
      <div className="pointer-events-auto">
        <Button variant="outline" size="icon" onClick={onPause} className="rounded-xl h-12 w-12 bg-white/80 hover:bg-white">
          <Pause className="w-6 h-6 text-slate-700" />
        </Button>
      </div>
    </div>
  );
}
