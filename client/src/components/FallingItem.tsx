import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";

interface FallingItemProps {
  x: number; // percentage
  y: number; // percentage
  value: number;
  isCorrect?: boolean;
  showGuide?: boolean;
}

export function FallingItem({ x, y, value, showGuide }: FallingItemProps) {
  return (
    <div
      className="absolute w-14 h-14"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: 'translateX(-50%)',
      }}
    >
      {/* Tutorial Guide */}
      {showGuide && (
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ repeat: Infinity, repeatType: "reverse", duration: 0.8 }}
          className="absolute -top-12 left-1/2 -translate-x-1/2 flex flex-col items-center z-50 pointer-events-none"
        >
          <span className="bg-accent text-accent-foreground text-xs px-2 py-1 rounded-full font-bold whitespace-nowrap shadow-sm mb-1">
            Catch Me!
          </span>
          <ArrowDown className="w-6 h-6 text-accent fill-current" />
        </motion.div>
      )}

      {/* The Meteor/Rock */}
      <div className="w-full h-full relative">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
           {/* Rock shape */}
           <path 
             d="M50,5 Q85,15 95,50 Q85,85 50,95 Q15,85 5,50 Q15,15 50,5" 
             fill="#94a3b8" 
             stroke="#475569" 
             strokeWidth="3"
           />
           {/* Craters */}
           <circle cx="30" cy="30" r="8" fill="#64748b" opacity="0.5" />
           <circle cx="70" cy="60" r="5" fill="#64748b" opacity="0.5" />
           <circle cx="40" cy="70" r="6" fill="#64748b" opacity="0.5" />
        </svg>
        
        {/* Number */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-2xl text-slate-900 font-bold">
            {value}
          </span>
        </div>
      </div>
    </div>
  );
}
