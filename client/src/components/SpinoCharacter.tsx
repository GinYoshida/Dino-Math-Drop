import { motion } from "framer-motion";

interface SpinoProps {
  holdingNumber: number;
  xPosition: number; // percentage 0-100
  isHurt?: boolean;
  isHappy?: boolean;
}

export function SpinoCharacter({ holdingNumber, xPosition, isHurt, isHappy }: SpinoProps) {
  return (
    <div 
      className="absolute bottom-16 transition-all duration-100 ease-out will-change-transform z-20"
      style={{ left: `${xPosition}%`, transform: `translateX(-50%)` }}
    >
      <div className="relative">
        {/* Held Number Bubble */}
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1, y: isHappy ? -10 : 0 }}
          className="absolute -top-12 left-1/2 -translate-x-1/2 w-10 h-10 bg-white border-4 border-primary rounded-full flex items-center justify-center font-display text-xl text-primary shadow-sm z-30"
        >
          {holdingNumber}
        </motion.div>

        {/* Spinosaurus SVG Representation */}
        <motion.div
          animate={isHurt ? { x: [0, -5, 5, -5, 5, 0], color: "#ef4444" } : { y: [0, -2, 0] }}
          transition={isHurt ? { duration: 0.4 } : { repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="w-24 h-24 relative filter drop-shadow-lg"
        >
          {/* Rough CSS/SVG Spinosaurus */}
          <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
            {/* Tail */}
            <path d="M10,70 Q-10,60 20,80" fill="#f59e0b" stroke="#92400e" strokeWidth="3" />
            
            {/* Back Sail */}
            <path d="M30,50 Q50,10 80,50" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
            
            {/* Body */}
            <ellipse cx="50" cy="70" rx="35" ry="25" fill="#f59e0b" stroke="#92400e" strokeWidth="3" />
            
            {/* Head */}
            <path d="M75,50 Q100,50 95,70 Q80,75 70,65" fill="#f59e0b" stroke="#92400e" strokeWidth="3" />
            
            {/* Eye */}
            <circle cx="85" cy="55" r="3" fill="white" />
            <circle cx="86" cy="55" r="1.5" fill="black" />
            
            {/* Mouth */}
            <path d="M90,65 Q95,65 92,68" fill="none" stroke="#92400e" strokeWidth="2" />
            
            {/* Legs */}
            <path d="M40,90 L40,100 M60,90 L60,100" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
            
            {/* Arms */}
            <path d="M65,70 Q75,65 80,60" fill="none" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
