
export type GameStatus = 'LANDING' | 'LOGIN' | 'START' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export type AlienType = 'standard' | 'fast' | 'golden';

export interface Arena {
  id: number;
  name: string;
  minScore: number;
  bgGradient: string;
  particleColor: string;
  difficultyMultiplier: number;
}

export interface AlienData {
  id: string;
  x: number;
  y: number;
  type: AlienType;
  size: number;
  createdAt: number;
  expiresAt: number;
  hasGlasses?: boolean;
}

export interface BombData {
  id: string;
  x: number;
  y: number;
  size: number;
  expiresAt: number;
  isMimic?: boolean; // Looks like a regular alien initially
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  color: string;
  angle: number;
  speed: number;
  life: number;
  isWave?: boolean;
}

export interface GameStats {
  score: number;
  highScore: number;
  combo: number;
  maxCombo: number;
  timeLeft: number;
  aliensDefeated: number;
  currentArenaId: number;
  coins: number;
  gems: number;
}

export interface UserInventory {
  items: string[]; // e.g., ['royal_glasses']
  unlockedArenas: number[];
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  date: number;
  isBot?: boolean;
}

export interface SavedGameState {
  stats: GameStats;
  aliens: AlienData[];
  bombs: BombData[];
  lastSaved: number;
}
