
import React from 'react';
import { AlienData } from '../types';

interface AlienProps {
  data: AlienData;
  onHit: (id: string) => void;
  showGlasses?: boolean;
}

const Alien: React.FC<AlienProps> = ({ data, onHit, showGlasses }) => {
  const getStyles = () => {
    switch (data.type) {
      case 'fast': 
        return {
          bg: 'bg-[#d980fa]',
          border: 'border-[#f368e0]',
          glow: 'shadow-[#f368e0]/40',
          fxClass: 'blur-fx'
        };
      case 'golden': 
        return {
          bg: 'bg-[#fff59d]',
          border: 'border-[#fbc531]',
          glow: 'shadow-[#fbc531]/60',
          fxClass: 'shimmer animate-pulse'
        };
      default: 
        return {
          bg: 'bg-[#fb966e]',
          border: 'border-[#e67e22]',
          glow: 'shadow-[#e67e22]/40',
          fxClass: 'animate-bounce'
        };
    }
  };

  const style = getStyles();

  return (
    <div
      onPointerDown={(e) => {
        e.stopPropagation();
        onHit(data.id);
      }}
      className={`absolute alien-pop rounded-[40%] cursor-pointer flex flex-col items-center justify-start pt-2 border-b-[6px] shadow-2xl transition-transform active:scale-90 ${style.bg} ${style.border} ${style.glow} ${style.fxClass}`}
      style={{
        left: `${data.x}%`,
        top: `${data.y}%`,
        width: `${data.size}px`,
        height: `${data.size * 1.2}px`,
        transform: 'translate(-50%, -50%)',
        zIndex: data.type === 'golden' ? 40 : 30
      }}
    >
      {/* Golden Crown */}
      {data.type === 'golden' && (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-yellow-400 text-xl drop-shadow-lg animate-bounce">
          👑
        </div>
      )}

      {/* Royal Glasses */}
      {showGlasses && (
        <div className="absolute top-4 left-0 w-full flex justify-center z-50 pointer-events-none">
          <div className="w-[80%] h-3 bg-slate-900 rounded-sm flex items-center justify-around border border-white/20">
             <div className="w-1/3 h-full bg-cyan-400/30"></div>
             <div className="w-1/3 h-full bg-cyan-400/30"></div>
          </div>
        </div>
      )}

      {/* Eyes */}
      <div className="flex gap-2 mt-1">
        <div className="w-2 h-2 bg-slate-900 rounded-full animate-pulse"></div>
        {data.type === 'golden' && <div className="w-2 h-2 bg-slate-900 rounded-full"></div>}
        <div className="w-2 h-2 bg-slate-900 rounded-full animate-pulse"></div>
      </div>
      
      {/* Squiggles */}
      <div className="absolute bottom-[-4px] left-0 w-full flex justify-around px-1">
        <div className={`w-2 h-3 rounded-full ${style.bg} opacity-80 animate-wiggle`}></div>
        <div className={`w-2 h-3 rounded-full ${style.bg} opacity-80 animate-wiggle-reverse`}></div>
        <div className={`w-2 h-3 rounded-full ${style.bg} opacity-80 animate-wiggle`}></div>
      </div>

      {/* Internal shimmer for golden */}
      {data.type === 'golden' && (
        <div className="absolute inset-0 rounded-[40%] shimmer opacity-40 pointer-events-none"></div>
      )}

      {/* Speed trails for fast */}
      {data.type === 'fast' && (
        <div className="absolute inset-0 rounded-[40%] blur-md bg-white/20 animate-pulse pointer-events-none"></div>
      )}
    </div>
  );
};

export default Alien;
