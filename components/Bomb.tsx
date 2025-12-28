
import React from 'react';
import { BombData } from '../types';

interface BombProps {
  data: BombData;
  onHit: (id: string) => void;
}

const Bomb: React.FC<BombProps> = ({ data, onHit }) => {
  return (
    <div
      onPointerDown={(e) => {
        e.stopPropagation();
        onHit(data.id);
      }}
      className="absolute alien-pop rounded-[40%] cursor-pointer flex items-center justify-center transition-transform active:scale-95 group overflow-hidden"
      style={{
        left: `${data.x}%`,
        top: `${data.y}%`,
        width: `${data.size}px`,
        height: `${data.size * 1.1}px`,
        transform: 'translate(-50%, -50%)',
        zIndex: 50
      }}
    >
      {/* Mimic Body: Looks like a regular alien from a distance, but slightly darker/jittery */}
      <div className={`absolute inset-0 bg-[#4a1a1a] rounded-[40%] border-b-[6px] border-red-900 shadow-xl shadow-red-900/40 animate-pulse`}></div>
      
      {/* Glitchy Eyes */}
      <div className="flex gap-2 relative z-10">
        <div className="w-2 h-2 bg-red-600 rounded-full animate-ping"></div>
        <div className="w-2 h-2 bg-red-600 rounded-full animate-ping"></div>
      </div>

      {/* Internal Glitch Lines */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="w-full h-1 bg-red-400 mt-4 animate-shimmer"></div>
        <div className="w-full h-1 bg-red-400 mt-2 animate-shimmer delay-75"></div>
      </div>

      {/* Subtle Danger Icon (Hard to see during fast play) */}
      <div className="absolute bottom-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-red-500 text-[10px] font-black uppercase">ERROR</span>
      </div>
    </div>
  );
};

export default Bomb;
