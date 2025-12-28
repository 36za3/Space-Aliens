
import React, { useState } from 'react';
import { LeaderboardEntry, Arena, UserInventory } from '../types';

interface LandingScreenProps {
  onEnter: () => void;
}

export const Logo = ({ scale = 1 }: { scale?: number }) => (
  <div className="relative inline-block py-4 px-12 select-none" style={{ transform: `scale(${scale})` }}>
    <div className="absolute inset-0 flex flex-col justify-center gap-1.5 opacity-40">
      <div className="h-2 w-full bg-[#2a1a30] rounded-full -ml-8 animate-pulse"></div>
      <div className="h-2 w-full bg-[#2a1a30] rounded-full -ml-4 animate-pulse delay-75"></div>
      <div className="h-2 w-full bg-[#2a1a30] rounded-full -ml-12 animate-pulse delay-150"></div>
    </div>
    <div className="relative z-10 bg-gradient-to-br from-[#4d3156] via-[#3d2645] to-[#1a0f1d] p-10 rounded-[3.5rem] shadow-[0_25px_60px_rgba(0,0,0,0.6)] border-8 border-[#fb966e]/30">
      <h1 className="font-pacifico text-[#fb966e] text-7xl md:text-9xl leading-none drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)] tracking-tighter">
        Space<br />Alien
      </h1>
      <div className="absolute -top-6 -right-6 bg-yellow-500 text-slate-950 font-orbitron font-black text-sm px-5 py-2 rounded-full shadow-2xl transform rotate-12 border-4 border-slate-900">ROYALE</div>
    </div>
  </div>
);

export function LandingScreen({ onEnter }: LandingScreenProps) {
  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#3d2645] via-[#2a1a30] to-[#1a0f1d] flex flex-col items-center justify-center p-6 z-[200] text-center overflow-hidden">
      <div className="animate-pop-in space-y-12 max-w-xl w-full relative z-10">
        <Logo scale={0.85} />
        
        <div className="space-y-6">
          <div className="bg-black/60 backdrop-blur-xl p-8 rounded-[3rem] border-4 border-white/5 shadow-inner transform -rotate-2 relative overflow-hidden group">
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
             <p className="text-[#fb966e] font-orbitron text-3xl tracking-[0.2em] uppercase font-black italic drop-shadow-lg">CLASH FOR THE CROWN</p>
             <p className="text-white/70 text-base mt-3 font-bold">Tap to conquer. Use Stardust to unlock Royal Safes.</p>
          </div>

          <button
            onClick={onEnter}
            className="group relative inline-flex w-full items-center justify-center px-12 py-10 font-orbitron font-black text-4xl text-[#1a0f1d] transition-all duration-300 bg-gradient-to-b from-[#fcd34d] via-[#fb966e] to-[#e67e22] rounded-[3rem] hover:scale-105 active:scale-95 shadow-[0_30px_80px_rgba(230,126,34,0.6)] border-b-[16px] border-[#8a4d16]"
          >
            BATTLE!
          </button>
        </div>
      </div>
      
      {/* Background Ambience */}
      <div className="absolute top-0 w-full h-full pointer-events-none opacity-30">
        <div className="absolute top-[10%] left-[5%] w-80 h-80 bg-[#fb966e] rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[5%] w-[30rem] h-[30rem] bg-[#9b59b6] rounded-full blur-[180px] animate-pulse delay-1000"></div>
      </div>
    </div>
  );
}

interface LoginScreenProps {
  onLogin: (name: string, email: string) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const ADMIN_EMAIL = 'jzuluagapedraza@gmail.com';
    const ADMIN_PASSWORD = 'Space2025@';

    const loginEmail = email.trim().toLowerCase();

    if (loginEmail === ADMIN_EMAIL && password !== ADMIN_PASSWORD) {
      setError('COMMANDER ACCESS REVOKED: SECURITY MISMATCH');
      return;
    }

    if (email && password) {
      const username = email.split('@')[0];
      onLogin(username, loginEmail);
    }
  };
  
  return (
    <div className="fixed inset-0 bg-slate-950/98 backdrop-blur-3xl flex items-center justify-center p-6 z-[100] text-center overflow-y-auto">
      <div className="max-w-md w-full space-y-8 animate-pop-in bg-[#3d2645] p-12 rounded-[4rem] border-4 border-[#fb966e]/40 shadow-[0_40px_100px_rgba(0,0,0,0.9)] my-auto">
        <div className="flex flex-col items-center">
           <Logo scale={0.5} />
           <h1 className="text-3xl font-orbitron font-black text-white mt-12 tracking-tight uppercase italic drop-shadow-md">Combat <span className="text-[#fb966e]">Manifest</span></h1>
        </div>

        {error && (
          <div className="bg-red-700 text-white p-5 rounded-3xl text-sm font-black font-orbitron animate-shake shadow-2xl border-4 border-red-500">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-6">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="pilot@starfleet.com"
            className="w-full bg-[#1a0f1d] border-4 border-white/10 text-white p-6 rounded-[2rem] focus:border-[#fb966e] outline-none transition-all placeholder-white/20 font-black"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-[#1a0f1d] border-4 border-white/10 text-white p-6 rounded-[2rem] focus:border-[#fb966e] outline-none transition-all placeholder-white/20 font-black"
          />
          <button
            type="submit"
            className="w-full bg-gradient-to-b from-[#fb966e] to-[#e67e22] text-[#1a0f1d] font-orbitron font-black text-2xl py-8 rounded-[2.5rem] shadow-2xl transition-all active:scale-95 border-b-[12px] border-[#a35d1a]"
          >
            ENTER
          </button>
        </form>
      </div>
    </div>
  );
}

interface VaultScreenProps {
  coins: number;
  gems: number;
  inventory: UserInventory;
  onUnlockItem: (itemId: string, cost: number) => void;
  onClose: () => void;
}

export function VaultScreen({ coins, gems, inventory, onUnlockItem, onClose }: VaultScreenProps) {
  const items = [
    { id: 'royal_glasses', name: 'Royal Glasses', cost: 1000, desc: 'Increases Golden Alien visibility', emoji: '🕶️' },
    { id: 'stardust_magnet', name: 'Stardust Magnet', cost: 5000, desc: 'Earn 2x Coins per hit', emoji: '🧲' }
  ];

  return (
    <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-2xl z-[300] flex items-center justify-center p-6 overflow-y-auto">
      <div className="max-w-xl w-full bg-[#1a0f1d] border-4 border-cyan-500 p-10 rounded-[4rem] shadow-2xl space-y-8 animate-pop-in">
        <div className="flex justify-between items-center border-b-4 border-cyan-500/20 pb-6">
          <h2 className="text-4xl font-orbitron text-cyan-400 font-black uppercase italic tracking-tighter">The Vault</h2>
          <button onClick={onClose} className="bg-red-600 text-white w-14 h-14 rounded-full font-black text-2xl">X</button>
        </div>

        <div className="flex gap-4 justify-center">
          <div className="bg-black/40 p-4 rounded-3xl border border-yellow-500/30 flex items-center gap-2">
            <span className="text-2xl">🪙</span>
            <span className="text-xl font-black text-yellow-400">{coins}</span>
          </div>
          <div className="bg-black/40 p-4 rounded-3xl border border-cyan-500/30 flex items-center gap-2">
            <span className="text-2xl">💎</span>
            <span className="text-xl font-black text-cyan-400">{gems}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {items.map(item => {
            const unlocked = inventory.items.includes(item.id);
            return (
              <div key={item.id} className={`p-6 rounded-[2.5rem] border-4 flex items-center justify-between transition-all ${unlocked ? 'border-green-500/30 bg-green-500/5' : 'border-white/10 bg-white/5'}`}>
                <div className="flex items-center gap-6">
                  <span className="text-5xl">{item.emoji}</span>
                  <div>
                    <h3 className="text-xl font-black text-white">{item.name}</h3>
                    <p className="text-sm text-white/50">{item.desc}</p>
                  </div>
                </div>
                {unlocked ? (
                  <span className="text-green-500 font-black uppercase text-sm">Unlocked</span>
                ) : (
                  <button 
                    onClick={() => onUnlockItem(item.id, item.cost)}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-4 rounded-2xl font-black shadow-lg"
                  >
                    🪙 {item.cost}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        
        <div className="text-center text-white/20 text-[10px] font-black uppercase tracking-[0.4em]">Vault Security Level: Omega</div>
      </div>
    </div>
  );
}

interface StartScreenProps {
  highScore: number;
  coins: number;
  gems: number;
  onStart: () => void;
  username: string;
  leaderboard: LeaderboardEntry[];
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onOpenVault: () => void;
}

export function StartScreen({ highScore, coins, gems, onStart, username, leaderboard, isAdmin, onOpenAdmin, onOpenVault }: StartScreenProps) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  return (
    <div className="fixed inset-0 flex items-center justify-center p-6 z-[100] text-center overflow-y-auto">
      <div className="max-w-md w-full space-y-10 my-auto animate-pop-in">
        <Logo scale={0.9} />

        <div className="bg-black/80 backdrop-blur-2xl p-8 rounded-[3.5rem] border-4 border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#fb966e] via-yellow-400 to-[#fb966e] animate-pulse"></div>
          <h2 className="text-4xl font-orbitron text-white font-black tracking-tighter uppercase">{username}</h2>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex flex-col">
              <span className="text-[10px] text-white/40 uppercase font-black">Record</span>
              <span className="text-xl text-[#fb966e] font-black">{highScore.toLocaleString()}</span>
            </div>
            <div className="w-[1px] h-10 bg-white/10"></div>
            <div className="flex flex-col">
              <span className="text-[10px] text-white/40 uppercase font-black">Stardust</span>
              <span className="text-xl text-yellow-400 font-black">{coins}</span>
            </div>
          </div>
          
          {isAdmin && (
            <button 
              onClick={onOpenAdmin}
              className="mt-6 bg-red-600 text-white px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest hover:scale-110 transition-transform shadow-lg border-2 border-red-400"
            >
              COMMAND OVERRIDE
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5">
          <button
            onClick={onStart}
            className="w-full bg-gradient-to-b from-[#fcd34d] via-[#fb966e] to-[#e67e22] text-[#1a0f1d] font-orbitron font-black text-4xl py-10 rounded-[3.5rem] shadow-[0_30px_80px_rgba(230,126,34,0.6)] transition-all transform hover:scale-105 active:scale-95 border-b-[16px] border-[#a35d1a]"
          >
            BATTLE!
          </button>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={onOpenVault}
              className="bg-cyan-600/20 border-4 border-cyan-500/50 text-cyan-400 font-orbitron py-5 rounded-[2.5rem] hover:bg-cyan-500 hover:text-white transition-all font-black uppercase tracking-[0.2em] text-sm shadow-xl"
            >
              Vault
            </button>
            <button
              onClick={() => setShowLeaderboard(!showLeaderboard)}
              className="bg-white/5 border-4 border-white/10 text-white font-orbitron py-5 rounded-[2.5rem] hover:bg-white/10 transition-all font-black uppercase tracking-[0.2em] text-sm shadow-xl"
            >
              Social
            </button>
          </div>
        </div>

        {showLeaderboard && (
          <div className="bg-[#1a0f1d]/95 backdrop-blur-3xl border-4 border-[#fb966e]/30 rounded-[3rem] p-8 animate-pop-in max-h-80 overflow-y-auto shadow-[0_50px_100px_rgba(0,0,0,0.8)]">
            <h3 className="text-[#fb966e] font-orbitron text-xl font-black mb-6 tracking-widest uppercase italic border-b-4 border-[#fb966e]/10 pb-4">Multiplayer Arena</h3>
            <div className="space-y-4">
              {leaderboard.sort((a,b) => b.score - a.score).slice(0, 20).map((entry, idx) => (
                <div key={idx} className={`flex justify-between items-center p-4 rounded-2xl ${entry.isBot ? 'bg-white/5 border border-white/5' : 'bg-[#fb966e]/10 border border-[#fb966e]/20'}`}>
                  <div className="flex items-center gap-4">
                    <span className="text-white/40 font-black text-xs">#{idx+1}</span>
                    <span className="text-white font-bold text-base">{entry.name} {entry.isBot && <span className="text-[10px] bg-cyan-600 px-2 py-0.5 rounded ml-2">BOT</span>}</span>
                  </div>
                  <span className="text-[#fb966e] font-black text-xl">{entry.score.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface GameOverScreenProps {
  score: number;
  maxCombo: number;
  highScore: number;
  earnedCoins: number;
  onRestart: () => void;
  rankData?: { rank: string; comment: string };
}

export function GameOverScreen({ score, maxCombo, highScore, earnedCoins, onRestart, rankData }: GameOverScreenProps) {
  return (
    <div className="fixed inset-0 bg-slate-950/98 backdrop-blur-3xl flex items-center justify-center p-6 z-[100] text-center overflow-y-auto">
      <div className="max-w-md w-full space-y-10 my-auto animate-pop-in">
        <h2 className="text-7xl font-orbitron font-black text-white tracking-tighter italic drop-shadow-2xl">VICTORY<br/><span className="text-[#fb966e]">ROYALE</span></h2>
        
        <div className="bg-white/5 p-10 rounded-[3.5rem] border-4 border-white/10 shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-2 gap-8 relative z-10">
            <div className="text-center">
              <div className="text-[11px] text-[#fb966e] uppercase font-black tracking-[0.3em] mb-2 opacity-80">Score</div>
              <div className="text-5xl font-orbitron text-white font-black">{score.toLocaleString()}</div>
            </div>
            <div className="text-center">
              <div className="text-[11px] text-yellow-400 uppercase font-black tracking-[0.3em] mb-2 opacity-80">Stardust Earned</div>
              <div className="text-5xl font-orbitron text-yellow-400 font-black">+{earnedCoins}</div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t-2 border-white/5">
            <div className="text-[11px] text-[#d980fa] uppercase font-black tracking-[0.3em] mb-2 opacity-80">Max Combo</div>
            <div className="text-4xl font-orbitron text-white font-black">x{maxCombo}</div>
          </div>
        </div>

        {rankData && (
          <div className="bg-gradient-to-br from-[#fb966e]/20 to-black/60 border-4 border-[#fb966e]/40 p-12 rounded-[4rem] relative overflow-hidden shadow-2xl">
            <div className="text-[11px] text-[#fb966e] uppercase font-black tracking-[0.4em] mb-4 opacity-90">Commander Verdict</div>
            <div className="text-5xl font-orbitron text-white mb-6 tracking-tighter font-black italic">{rankData.rank}</div>
            <p className="text-white/80 italic text-xl leading-relaxed font-bold">"{rankData.comment}"</p>
          </div>
        )}

        <button
          onClick={onRestart}
          className="w-full bg-gradient-to-b from-[#fcd34d] via-[#fb966e] to-[#e67e22] text-[#1a0f1d] font-orbitron font-black text-4xl py-10 rounded-[3.5rem] transition-all hover:scale-105 active:scale-95 border-b-[16px] border-[#a35d1a] shadow-[0_30px_80px_rgba(230,126,34,0.6)]"
        >
          RE-BATTLE!
        </button>
      </div>
    </div>
  );
}
