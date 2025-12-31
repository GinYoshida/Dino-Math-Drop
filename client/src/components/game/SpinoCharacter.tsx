import { motion } from "framer-motion";

interface SpinoCharacterProps {
  x: number; // Percentage 0-100
  holdingNumber: number;
}

export function SpinoCharacter({ x, holdingNumber }: SpinoCharacterProps) {
  return (
    <div 
      className="absolute bottom-16 w-24 h-24 sm:w-32 sm:h-32 transition-transform duration-75 ease-linear will-change-transform z-20"
      style={{ 
        left: `${x}%`,
        transform: `translateX(-50%)`,
      }}
    >
      {/* Dinosaur Character */}
      <div className="relative w-full h-full">
        {/* Held Number Bubble */}
        <motion.div 
          className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white border-4 border-primary rounded-full w-14 h-14 flex items-center justify-center shadow-lg z-30"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1, y: [0, -5, 0] }}
          transition={{ 
            y: { repeat: Infinity, duration: 2, ease: "easeInOut" }
          }}
        >
          <span className="font-display text-2xl font-bold text-primary">{holdingNumber}</span>
        </motion.div>

        {/* Spino SVG */}
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
          <g transform="scale(-1, 1) translate(-100, 0)">
            {/* Tail */}
            <path d="M10 70 Q 5 80 15 85 L 35 75 Z" fill="#22c55e" />
            
            {/* Body */}
            <path d="M30 60 Q 30 90 70 90 L 80 70 Q 80 50 60 50 Z" fill="#22c55e" />
            
            {/* Spines/Sail */}
            <path d="M35 60 Q 50 20 75 60 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" />
            
            {/* Head */}
            <path d="M75 50 Q 95 40 98 55 Q 95 70 78 70 Z" fill="#22c55e" />
            
            {/* Eye */}
            <circle cx="85" cy="55" r="2" fill="white" />
            <circle cx="86" cy="55" r="1" fill="black" />
            
            {/* Legs */}
            <path d="M45 85 L 45 95 L 55 95" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
            <path d="M65 85 L 65 95 L 75 95" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
            
            {/* Arms */}
            <path d="M70 65 L 75 75 L 80 72" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}
