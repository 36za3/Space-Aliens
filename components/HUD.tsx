
import React from 'react';
import { Arena } from '../types';

interface HUDProps {
  score: number;
  timeLeft: number;
  combo: number;
  coins: number;
  gems: number;
  onPause: () => void;
  announcement?: string;
  currentArena?: Arena;
}

const HUD: React.FC<HUDProps> = ({ score, timeLeft, combo, coins, gems, onPause, announcement, currentArena }) => {
  return (
    <div className="fixed top-0 left-0 w-full flex flex-col pointer-events-none z-50">
      {/* Global Announcement */}
      {announcement && (
        <div className="announcement-bar w-full bg-gradient-to-r from-red-600 via-[#fb966e] to-red-600 text-slate-900 py-1 px-4 text-center font-black font-orbitron text-xs shadow-lg border-b-2 border-white/20 uppercase tracking-[0.1em]">
          <span className="animate-pulse">⚠️ SIGNAL: {announcement}</span>
        </div>
      )}

      <div className="p-4 flex justify-between items-start">
        {/* Arena & Score */}
        <div className="flex flex-col gap-2">
          <div className="bg-black/40 backdrop-blur-md border border-white/10 px-4 py-1 rounded-full self-start mb-1 flex items-center gap-2">
            <span className="text-yellow-400">🏆</span>
            <div className="flex flex-col">
              <div className="text-[8px] text-white/50 uppercase font-bold tracking-[0.2em]">Arena {currentArena?.id}</div>
              <div className="text-xs font-orbitron text-[#fb966e] uppercase tracking-tighter leading-tight">{currentArena?.name || 'Loading...'}</div>
            </div>
          </div>
          
          <div className="bg-black/60 backdrop-blur-md border border-[#fb966e]/30 px-5 py-2 rounded-2xl shadow-2xl">
            <div className="text-[9px] text-[#fb966e] font-black uppercase tracking-widest opacity-70">Battle Score</div>
            <div className="text-3xl font-orbitron text-white neon-glow leading-none">{score.toLocaleString()}</div>
          </div>
          
          {/* Currency Bar */}
          <div className="flex gap-2 mt-1">
            <div className="bg-black/60 backdrop-blur-md border border-yellow-500/30 px-3 py-1 rounded-xl flex items-center gap-2">
              <span className="text-sm">🪙</span>
              <span className="text-xs font-bold text-yellow-400">{coins}</span>
            </div>
            <div className="bg-black/60 backdrop-blur-md border border-cyan-500/30 px-3 py-1 rounded-xl flex items-center gap-2">
              <span className="text-sm">💎</span>
              <span className="text-xs font-bold text-cyan-400">{gems}</span>
            </div>
          </div>

          {combo > 1 && (
            <div className="bg-gradient-to-r from-red-500 via-[#fb966e] to-orange-400 px-4 py-1.5 rounded-full animate-bounce self-start shadow-xl mt-2 border border-white/20">
              <span className="text-white font-black italic text-sm tracking-widest">COMBO x{combo}</span>
            </div>
          )}
        </div>

        {/* Timer */}
        <div className="flex flex-col items-center mt-2">
          <div className={`bg-black/80 backdrop-blur-lg border-4 px-10 py-3 rounded-[2.5rem] shadow-2xl transition-all duration-300 ${timeLeft <= 10 ? 'border-red-600 scale-125 shadow-red-600/40' : 'border-[#fb966e]/20'}`}>
            <div className={`text-5xl font-orbitron font-black ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
              {Math.ceil(timeLeft)}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-2 mt-2 pointer-events-auto">
          <button 
            onClick={onPause}
            className="bg-white/10 hover:bg-[#fb966e] p-4 rounded-[1.5rem] backdrop-blur-md border border-white/20 transition-all active:scale-90 group shadow-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-6 h-6 text-white group-hover:text-slate-900">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HUD;
