import { motion } from "framer-motion";

interface FallingItemProps {
  id: number;
  value: number;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
}

export function FallingItem({ value, x, y }: FallingItemProps) {
  return (
    <div 
      className="absolute w-16 h-16 transition-none will-change-transform z-10"
      style={{ 
        left: `${x}%`,
        top: `${y}%`,
        transform: 'translateX(-50%)'
      }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="relative w-full h-full"
      >
        {/* Rock/Meteor Graphic */}
        <div className="absolute inset-0 bg-stone-500 rounded-full border-b-4 border-stone-700 shadow-lg flex items-center justify-center overflow-hidden">
           {/* Texture */}
           <div className="absolute top-2 left-3 w-3 h-2 bg-stone-400 rounded-full opacity-50"></div>
           <div className="absolute bottom-3 right-4 w-4 h-3 bg-stone-600 rounded-full opacity-30"></div>
           
           <span className="font-display text-2xl text-white font-bold drop-shadow-md relative z-10">
             {value}
           </span>
        </div>
        
        {/* Speed lines effect (optional polish) */}
        <div className="absolute -top-4 left-1/2 w-0.5 h-6 bg-white/40 -translate-x-1/2 rounded-full"></div>
      </motion.div>
    </div>
  );
}
