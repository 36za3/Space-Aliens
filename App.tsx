
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameStatus, AlienData, AlienType, BombData, GameStats, Particle, LeaderboardEntry, SavedGameState, Arena, UserInventory } from './types';
import Alien from './components/Alien';
import Bomb from './components/Bomb';
import HUD from './components/HUD';
import { StartScreen, GameOverScreen, LoginScreen, LandingScreen, VaultScreen } from './components/Screens';
import { getGalacticRank } from './services/geminiService';
import { audioService } from './services/audioService';

const GAME_DURATION = 60;
const COMBO_TIMEOUT = 1400;
const ADMIN_EMAIL = 'jzuluagapedraza@gmail.com';
const SAVE_KEY = 'spaceAlienSavedState';

const ARENAS: Arena[] = [
  { id: 1, name: 'Training Grounds', minScore: 0, bgGradient: 'radial-gradient(circle at center, #5d3d6b 0%, #3d2645 100%)', particleColor: '#fb966e', difficultyMultiplier: 1.0 },
  { id: 2, name: 'Neon Outpost', minScore: 8000, bgGradient: 'radial-gradient(circle at center, #1b4d3e 0%, #0a1f18 100%)', particleColor: '#2ecc71', difficultyMultiplier: 1.3 },
  { id: 3, name: 'Cyber Peak', minScore: 20000, bgGradient: 'radial-gradient(circle at center, #1a3a5f 0%, #0c1c2e 100%)', particleColor: '#3498db', difficultyMultiplier: 1.6 },
  { id: 4, name: 'Royal Orbit', minScore: 45000, bgGradient: 'radial-gradient(circle at center, #7d5a2b 0%, #3e2d15 100%)', particleColor: '#f1c40f', difficultyMultiplier: 2.0 },
  { id: 5, name: 'Legendary Rift', minScore: 100000, bgGradient: 'radial-gradient(circle at center, #4b0082 0%, #1a0f1d 100%)', particleColor: '#9b59b6', difficultyMultiplier: 2.5 },
];

const App: React.FC = () => {
  const [status, setStatus] = useState<GameStatus>('LANDING');
  const [showVault, setShowVault] = useState(false);
  const [username, setUsername] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');
  const [inventory, setInventory] = useState<UserInventory>({ items: [], unlockedArenas: [1] });
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [aliens, setAliens] = useState<AlienData[]>([]);
  const [bombs, setBombs] = useState<BombData[]>([]);
  const [isShaking, setIsShaking] = useState(false);
  const [announcement, setAnnouncement] = useState<string>('');
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [adminMsg, setAdminMsg] = useState('');
  const [godMode, setGodMode] = useState(false);

  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: parseInt(localStorage.getItem('spaceAlienHighScore') || '0'),
    coins: parseInt(localStorage.getItem('spaceAlienCoins') || '0'),
    gems: parseInt(localStorage.getItem('spaceAlienGems') || '50'),
    combo: 1,
    maxCombo: 1,
    timeLeft: GAME_DURATION,
    aliensDefeated: 0,
    currentArenaId: 1,
  });
  
  const [rankData, setRankData] = useState<{ rank: string; comment: string } | undefined>(undefined);
  const [particles, setParticles] = useState<Particle[]>([]);

  const gameLoopRef = useRef<number | undefined>(undefined);
  const lastSpawnRef = useRef<number>(0);
  const lastHitTimeRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  const currentArena = ARENAS.find(a => a.id === stats.currentArenaId) || ARENAS[0];
  const isAdminUser = userEmail.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();

  // Load and Save
  useEffect(() => {
    const savedL = localStorage.getItem('spaceAlienLeaderboard');
    if (savedL) setLeaderboard(JSON.parse(savedL));
    else {
      // Seed with some "multiplayer" bots
      const seed: LeaderboardEntry[] = [
        { name: 'X-Master', score: 95000, date: Date.now(), isBot: true },
        { name: 'NeonTap', score: 42000, date: Date.now(), isBot: true },
        { name: 'VoidWalker', score: 120000, date: Date.now(), isBot: true }
      ];
      setLeaderboard(seed);
    }
    const savedInv = localStorage.getItem('spaceAlienInventory');
    if (savedInv) setInventory(JSON.parse(savedInv));

    const savedMsg = localStorage.getItem('spaceAlienAnnouncement');
    if (savedMsg) setAnnouncement(savedMsg);
  }, []);

  useEffect(() => {
    localStorage.setItem('spaceAlienCoins', stats.coins.toString());
    localStorage.setItem('spaceAlienGems', stats.gems.toString());
    localStorage.setItem('spaceAlienInventory', JSON.stringify(inventory));
  }, [stats.coins, stats.gems, inventory]);

  // Admin hotkey
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2' && isAdminUser) setShowAdminPanel(prev => !prev);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdminUser]);

  // Simulated Multiplayer Feed
  useEffect(() => {
    if (status !== 'PLAYING') return;
    const interval = setInterval(() => {
      if (Math.random() > 0.8) {
        const botNames = ['X-Master', 'NeonTap', 'VoidWalker', 'StarHunter'];
        const name = botNames[Math.floor(Math.random() * botNames.length)];
        setAnnouncement(`${name} JUST HIT A 50x COMBO!`);
        setTimeout(() => setAnnouncement(''), 3000);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [status]);

  // Arena Progression
  useEffect(() => {
    const targetArena = [...ARENAS].reverse().find(a => stats.score >= a.minScore);
    if (targetArena && targetArena.id !== stats.currentArenaId) {
      setStats(prev => ({ ...prev, currentArenaId: targetArena.id }));
      triggerVibrate([100, 50, 100]);
      
      const arenaParticles: Particle[] = Array.from({ length: 50 }).map((_, i) => ({
        id: 'arena-up-'+Math.random(),
        x: 50,
        y: 50,
        color: targetArena.particleColor,
        angle: (i / 50) * Math.PI * 2,
        speed: 15,
        life: 2.5,
        isWave: true,
      }));
      setParticles(prev => [...prev, ...arenaParticles]);
    }
  }, [stats.score, stats.currentArenaId]);

  const triggerVibrate = (pattern: number | number[]) => {
    if (typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  };

  const spawnEntities = useCallback(() => {
    const timeElapsed = GAME_DURATION - stats.timeLeft;
    const progressFactor = timeElapsed / GAME_DURATION;
    const arenaMult = currentArena.difficultyMultiplier;
    
    const currentInterval = (1100 / arenaMult) - (progressFactor * (500 / arenaMult));
    const currentBombChance = 0.10 + (progressFactor * 0.20 * arenaMult);

    if (Date.now() - lastSpawnRef.current > currentInterval) {
      const alienId = Math.random().toString(36).substring(7);
      const rand = Math.random();
      let type: AlienType = 'standard';
      let size = 85;
      let duration = (3500 / arenaMult) - (progressFactor * 1200);

      if (rand > 0.93) { type = 'golden'; size = 65; duration *= 0.5; }
      else if (rand > 0.78) { type = 'fast'; size = 75; duration *= 0.7; }

      const newAlien: AlienData = {
        id: alienId,
        x: 10 + Math.random() * 80,
        y: 15 + Math.random() * 70,
        type,
        size: size * (0.8 + Math.random() * 0.4),
        createdAt: Date.now(),
        expiresAt: Date.now() + duration,
      };
      setAliens(prev => [...prev, newAlien]);
      audioService.playSpawn();

      if (Math.random() < currentBombChance) {
        const bombId = Math.random().toString(36).substring(7);
        setBombs(prev => [...prev, {
          id: bombId,
          x: 10 + Math.random() * 80,
          y: 15 + Math.random() * 70,
          size: 75,
          expiresAt: Date.now() + 2500,
        }]);
      }
      lastSpawnRef.current = Date.now();
    }
  }, [stats.timeLeft, currentArena]);

  const handleHit = useCallback((id: string) => {
    const now = Date.now();
    const hitAlien = aliens.find(a => a.id === id);
    if (!hitAlien) return;

    triggerVibrate(30);
    const timeSinceLastHit = now - lastHitTimeRef.current;
    let newCombo = stats.combo;
    if (timeSinceLastHit < COMBO_TIMEOUT) {
      newCombo += 1;
      if (newCombo % 5 === 0) audioService.playCombo(newCombo);
    } else {
      newCombo = 1;
    }

    audioService.playHit(hitAlien.type);
    let basePoints = 10;
    let coinReward = 1;
    if (hitAlien.type === 'fast') { basePoints = 50; coinReward = 5; }
    if (hitAlien.type === 'golden') { basePoints = 250; coinReward = 20; }
    
    // Magnet Buff
    if (inventory.items.includes('stardust_magnet')) coinReward *= 2;

    const points = Math.floor(basePoints * newCombo * currentArena.difficultyMultiplier);

    setStats(prev => ({
      ...prev,
      score: prev.score + points,
      coins: prev.coins + (coinReward * newCombo),
      combo: newCombo,
      maxCombo: Math.max(prev.maxCombo, newCombo),
      aliensDefeated: prev.aliensDefeated + 1,
    }));

    setAliens(prev => prev.filter(a => a.id !== id));
    lastHitTimeRef.current = now;

    // Use current arena color for particles
    const color = hitAlien.type === 'golden' ? '#fff59d' : (hitAlien.type === 'fast' ? '#d980fa' : currentArena.particleColor);
    
    const hitParticles: Particle[] = [
      { id: 'wave-'+Math.random(), x: hitAlien.x, y: hitAlien.y, color, angle: 0, speed: 0, life: 1.0, isWave: true },
      ...Array.from({ length: 20 }).map((_, i) => ({
        id: Math.random().toString(),
        x: hitAlien.x,
        y: hitAlien.y,
        color,
        angle: (i / 20) * Math.PI * 2,
        speed: 6 + Math.random() * 12,
        life: 1.5,
      }))
    ];
    setParticles(prev => [...prev, ...hitParticles]);
  }, [aliens, stats.combo, currentArena, inventory]);

  const handleBombHit = useCallback((id: string) => {
    if (godMode) {
      setStats(prev => ({ ...prev, score: prev.score + 1000, coins: prev.coins + 500 }));
      setBombs(prev => prev.filter(b => b.id !== id));
      return;
    }

    triggerVibrate([300, 100, 300]);
    audioService.playBombHit();
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 600);

    setStats(prev => ({
      ...prev,
      score: Math.max(0, prev.score - 2000),
      coins: Math.max(0, prev.coins - 100),
      combo: 1
    }));
    setBombs(prev => prev.filter(b => b.id !== id));
    
    // Red explosion particles
    const boom: Particle[] = Array.from({ length: 40 }).map((_, i) => ({
      id: 'bomb-boom-'+Math.random(),
      x: 50,
      y: 50,
      color: '#ff0000',
      angle: Math.random() * Math.PI * 2,
      speed: Math.random() * 5,
      life: 2.5,
    }));
    setParticles(prev => [...prev, ...boom]);
  }, [godMode]);

  const handleLogin = (name: string, email: string) => {
    setUsername(name);
    setUserEmail(email);
    setStatus('START');
  };

  const startGame = () => {
    setStats(prev => ({
      ...prev,
      score: 0,
      combo: 1,
      maxCombo: 1,
      timeLeft: GAME_DURATION,
      aliensDefeated: 0,
      currentArenaId: 1,
    }));
    setAliens([]);
    setBombs([]);
    setParticles([]);
    setRankData(undefined);
    setStatus('PLAYING');
    audioService.playBGM();
    lastSpawnRef.current = Date.now();
    startTimeRef.current = Date.now();
  };

  const handlePause = () => {
    const stateToSave: SavedGameState = {
      stats: { ...stats },
      aliens: [...aliens],
      bombs: [...bombs],
      lastSaved: Date.now()
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(stateToSave));
    setStatus('PAUSED');
    audioService.stopBGM();
  };

  const handleResume = () => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try {
        const savedState: SavedGameState = JSON.parse(saved);
        setStats(savedState.stats);
        setAliens(savedState.aliens);
        setBombs(savedState.bombs);
        startTimeRef.current = Date.now() - (GAME_DURATION - savedState.stats.timeLeft) * 1000;
        localStorage.removeItem(SAVE_KEY);
      } catch (e) {
        startTimeRef.current = Date.now() - (GAME_DURATION - stats.timeLeft) * 1000;
      }
    } else {
      startTimeRef.current = Date.now() - (GAME_DURATION - stats.timeLeft) * 1000;
    }
    setStatus('PLAYING');
    audioService.playBGM();
  };

  const endGame = useCallback(async () => {
    setStatus('GAMEOVER');
    audioService.playGameOver();
    localStorage.removeItem(SAVE_KEY);
    
    const earnedCoins = Math.floor(stats.score / 100);
    setStats(prev => ({ ...prev, coins: prev.coins + earnedCoins }));

    if (stats.score > stats.highScore) {
      localStorage.setItem('spaceAlienHighScore', stats.score.toString());
      setStats(prev => ({ ...prev, highScore: prev.score }));
    }

    const newEntry: LeaderboardEntry = { name: username, score: stats.score, date: Date.now() };
    const updatedL = [...leaderboard, newEntry].sort((a, b) => b.score - a.score).slice(0, 100);
    setLeaderboard(updatedL);
    localStorage.setItem('spaceAlienLeaderboard', JSON.stringify(updatedL));

    const gRank = await getGalacticRank(stats.score, stats.maxCombo);
    setRankData(gRank);
  }, [stats.score, stats.highScore, stats.maxCombo, username, leaderboard]);

  useEffect(() => {
    if (status !== 'PLAYING') return;
    const frame = () => {
      const now = Date.now();
      const elapsed = (now - startTimeRef.current) / 1000;
      const remaining = Math.max(0, GAME_DURATION - elapsed);
      setStats(prev => ({ ...prev, timeLeft: remaining }));

      if (remaining <= 0) { endGame(); return; }

      setAliens(prev => prev.filter(a => a.expiresAt > now));
      setBombs(prev => prev.filter(b => b.expiresAt > now));
      spawnEntities();

      setParticles(prev => 
        prev
          .map(p => ({
            ...p,
            x: p.x + (p.isWave ? 0 : Math.cos(p.angle) * p.speed * 0.1),
            y: p.y + (p.isWave ? 0 : Math.sin(p.angle) * p.speed * 0.1),
            life: p.life - (p.isWave ? 0.03 : 0.04),
          }))
          .filter(p => p.life > 0)
      );

      if (now - lastHitTimeRef.current > COMBO_TIMEOUT && stats.combo > 1) {
        setStats(prev => ({ ...prev, combo: 1 }));
      }
      gameLoopRef.current = requestAnimationFrame(frame);
    };
    gameLoopRef.current = requestAnimationFrame(frame);
    return () => { if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current); };
  }, [status, spawnEntities, endGame, stats.combo]);

  const executeBroadcast = () => {
    const trimmed = adminMsg.trim();
    setAnnouncement(trimmed);
    localStorage.setItem('spaceAlienAnnouncement', trimmed);
    window.dispatchEvent(new StorageEvent('storage', { key: 'spaceAlienAnnouncement', newValue: trimmed }));
    setShowAdminPanel(false);
    setAdminMsg('');
  };

  /**
   * Fix: Defined forceNextArena to allow skipping to the next arena level in admin mode.
   * This function sets the player's score to the minimum required score for the next arena.
   */
  const forceNextArena = () => {
    const currentIndex = ARENAS.findIndex(a => a.id === stats.currentArenaId);
    if (currentIndex !== -1 && currentIndex < ARENAS.length - 1) {
      const nextArena = ARENAS[currentIndex + 1];
      setStats(prev => ({ ...prev, score: nextArena.minScore }));
    }
  };

  const unlockItem = (itemId: string, cost: number) => {
    if (stats.coins >= cost) {
      setStats(prev => ({ ...prev, coins: prev.coins - cost }));
      setInventory(prev => ({ ...prev, items: [...prev.items, itemId] }));
      triggerVibrate([50, 50, 100]);
    } else {
      alert("NOT ENOUGH STARDUST!");
    }
  };

  return (
    <div 
      className={`relative w-screen h-screen overflow-hidden flex items-center justify-center transition-all duration-1000 ${isShaking ? 'shake' : ''}`}
      style={{ background: currentArena.bgGradient }}
    >
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute top-1/4 left-1/4 w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
        <div className="absolute bottom-[15%] right-[20%] w-3 h-3 rounded-full blur-[2px] animate-ping" style={{ backgroundColor: currentArena.particleColor }}></div>
      </div>

      {status === 'LANDING' && <LandingScreen onEnter={() => setStatus('LOGIN')} />}
      {status === 'LOGIN' && <LoginScreen onLogin={handleLogin} />}
      {status === 'START' && (
        <StartScreen 
          highScore={stats.highScore} 
          coins={stats.coins}
          gems={stats.gems}
          onStart={startGame} 
          username={username} 
          leaderboard={leaderboard} 
          isAdmin={isAdminUser}
          onOpenAdmin={() => setShowAdminPanel(true)}
          onOpenVault={() => setShowVault(true)}
        />
      )}

      {showVault && (
        <VaultScreen 
          coins={stats.coins} 
          gems={stats.gems} 
          inventory={inventory} 
          onUnlockItem={unlockItem} 
          onClose={() => setShowVault(false)} 
        />
      )}

      {status === 'PLAYING' && (
        <>
          <HUD 
            score={stats.score} 
            timeLeft={stats.timeLeft} 
            combo={stats.combo} 
            coins={stats.coins}
            gems={stats.gems}
            announcement={announcement} 
            currentArena={currentArena} 
            onPause={handlePause} 
          />
          <div className="relative w-full h-full">
            {aliens.map(alien => <Alien key={alien.id} data={alien} onHit={handleHit} showGlasses={inventory.items.includes('royal_glasses')} />)}
            {bombs.map(bomb => <Bomb key={bomb.id} data={bomb} onHit={handleBombHit} />)}
            {particles.map(p => (
              p.isWave ? (
                <div key={p.id} className="absolute border-8 rounded-full pointer-events-none"
                  style={{ left: `${p.x}%`, top: `${p.y}%`, borderColor: p.color, width: `${(1 - p.life) * 500}px`, height: `${(1 - p.life) * 500}px`, opacity: p.life, transform: 'translate(-50%, -50%)' }}
                />
              ) : (
                <div key={p.id} className="absolute w-3 h-3 rounded-full pointer-events-none shadow-[0_0_15px_currentColor]"
                  style={{ left: `${p.x}%`, top: `${p.y}%`, backgroundColor: p.color, color: p.color, opacity: p.life, transform: `scale(${p.life * 3})` }}
                />
              )
            ))}
          </div>
        </>
      )}

      {status === 'PAUSED' && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-[40px] z-[400] flex items-center justify-center p-6">
          <div className="bg-[#2a1a30] p-12 rounded-[4rem] border-4 border-[#fb966e]/30 text-center space-y-10 shadow-2xl w-full max-w-sm border-b-[20px] border-slate-900">
            <h2 className="text-6xl font-orbitron text-white italic font-black tracking-tighter uppercase drop-shadow-lg">STASIS</h2>
            <div className="space-y-4">
              <button onClick={handleResume} className="w-full bg-gradient-to-b from-[#fcd34d] via-[#fb966e] to-[#e67e22] text-[#1a0f1d] font-orbitron font-black text-2xl py-8 rounded-2xl shadow-xl transition-all active:scale-95 border-b-[10px] border-[#a35d1a]">RESUME</button>
              <button onClick={() => { localStorage.removeItem(SAVE_KEY); setStatus('START'); }} className="w-full bg-red-600/20 text-red-500 font-black py-4 rounded-xl border-2 border-red-500/20 hover:bg-red-600 hover:text-white transition-all uppercase text-xs">ABORT MISSION</button>
            </div>
          </div>
        </div>
      )}

      {status === 'GAMEOVER' && (
        <GameOverScreen 
          score={stats.score} 
          maxCombo={stats.maxCombo} 
          highScore={stats.highScore} 
          earnedCoins={Math.floor(stats.score / 100)}
          onRestart={startGame} 
          rankData={rankData} 
        />
      )}

      {/* ADMIN PROTOCOL PANEL - COMMANDER ZULUAGA ONLY */}
      {showAdminPanel && (
        <div className="fixed inset-0 bg-black/98 flex items-center justify-center p-6 z-[500] overflow-y-auto backdrop-blur-[60px]">
          <div className="bg-[#050505] border-8 border-red-800 p-12 rounded-[5rem] w-full max-w-2xl space-y-12 shadow-[0_0_200px_rgba(220,38,38,0.5)] relative overflow-hidden">
            <div className="absolute inset-0 bg-red-900/5 opacity-20 pointer-events-none animate-shimmer"></div>
            <div className="flex justify-between items-center border-b-8 border-red-800/40 pb-8 relative z-10">
              <div className="text-left">
                <h2 className="text-5xl font-orbitron text-red-600 font-black tracking-tighter uppercase italic">ADMIN OVERRIDE</h2>
                <p className="text-red-500/60 text-xs font-black uppercase tracking-[0.5em] mt-2 italic">Signal Source: jzuluagapedraza@gmail.com</p>
              </div>
              <button onClick={() => setShowAdminPanel(false)} className="bg-red-800 text-white w-20 h-20 rounded-full font-black text-4xl hover:scale-110 transition-transform shadow-2xl border-8 border-red-500">X</button>
            </div>
            
            <div className="grid grid-cols-2 gap-8 relative z-10">
               <button onClick={() => { if(window.confirm("NUKE EVERYTHING?")) { localStorage.clear(); window.location.reload(); } }} className="bg-red-800 text-white py-6 rounded-[2rem] font-black text-sm uppercase hover:bg-red-600 shadow-2xl border-b-8 border-red-950">WIPE SERVER DATA</button>
               <button onClick={() => setGodMode(!godMode)} className={`${godMode ? 'bg-cyan-500 text-black shadow-[0_0_50px_rgba(6,182,212,0.8)]' : 'bg-white/5 text-white/40 border-4 border-white/10'} py-6 rounded-[2rem] font-black text-sm uppercase transition-all`}>GOD MODE: {godMode ? 'ACTIVE' : 'IDLE'}</button>
               <button onClick={() => setStats(prev => ({ ...prev, coins: prev.coins + 50000, gems: prev.gems + 1000 }))} className="bg-gradient-to-r from-yellow-500 to-yellow-800 text-white py-6 rounded-[2rem] font-black text-sm uppercase shadow-2xl border-b-8 border-yellow-950">STARDUST INJECTION</button>
               <button onClick={forceNextArena} className="bg-gradient-to-r from-purple-600 to-indigo-800 text-white py-6 rounded-[2rem] font-black text-sm uppercase shadow-2xl border-b-8 border-purple-950">SKIP ARENA</button>
               <button onClick={() => { setAliens([]); setBombs([]); }} className="bg-orange-700 text-white py-6 rounded-[2rem] font-black text-sm uppercase col-span-2 shadow-2xl hover:bg-orange-600 border-b-8 border-orange-950">OBLITERATE BATTLEFIELD</button>
            </div>

            <div className="space-y-6 relative z-10">
              <label className="text-sm font-black text-red-600 uppercase tracking-[0.8em] ml-4 opacity-80">Signal Broadcast System</label>
              <textarea 
                className="w-full bg-black border-4 border-red-800/30 rounded-[3rem] p-10 text-white font-mono focus:border-red-600 outline-none transition-all h-48 shadow-inner text-2xl" 
                placeholder="INPUT SIGNAL CONTENT..." 
                value={adminMsg} 
                onChange={(e) => setAdminMsg(e.target.value)} 
              />
              <button onClick={executeBroadcast} className="w-full bg-red-700 hover:bg-red-600 text-white font-orbitron font-black text-3xl py-10 rounded-[3rem] shadow-[0_0_80px_rgba(220,38,38,0.6)] active:scale-95 transition-all border-b-[14px] border-red-950">EXECUTE BROADCAST</button>
            </div>

            <div className="flex items-center justify-center gap-4 py-4 relative z-10">
               <div className="w-4 h-4 bg-green-500 rounded-full animate-ping"></div>
               <span className="text-white/30 text-xs font-black tracking-[0.8em] uppercase">Status: Admin Abuse Mode Engaged</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
