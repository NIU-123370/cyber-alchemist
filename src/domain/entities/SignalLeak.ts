export interface SignalLeak {
  id: number;
  achievementId: number;
  sourceSessionId: string;
  interceptedBy: string | null;
  leakScore: number;
  decoded: boolean;
  decodedAt: Date | null;
  createdAt: Date;
}

export interface SignalLeakWithDetails extends SignalLeak {
  achievementName: string;
  achievementRarity: string;
  achievementComment: string;
  sourceNickname: string;
}

export const SIGNAL_LEAK_CONFIG = {
  R_LEAK_CHANCE: 0.1,   // 10% chance for R achievements
  SR_LEAK_CHANCE: 0.2,  // 20% chance for SR achievements
  SSR_LEAK_CHANCE: 0.05, // 5% for SSR (rarer leaks = more valuable)
  UR_LEAK_CHANCE: 0.01,  // 1% for UR (extremely rare signal leaks)
  DECODE_COST: 30,       // Emotion points to decode
  MAX_LEAKS_PER_USER: 10, // Max undecoded leaks at a time
};
