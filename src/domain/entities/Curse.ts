import { Rarity } from "./Achievement";

export interface VirusAchievement {
  id: number;
  achievementId: number;
  sessionId: string;
  curseText: string;
  curseDuration: number;
  cured: boolean;
  curedBySessionId: string | null;
  curedAt: Date | null;
  createdAt: Date;
}

export interface CurseState {
  activeCurse: string | null;
  curseRemainingForges: number;
}

export interface CureResult {
  success: boolean;
  method: "friend" | "emotion_points";
  curedBy?: string;
}

export const CURSE_CONFIG = {
  CURE_EMOTION_POINTS_COST: 50,
  CURE_FRIEND_REQUIRED: true,
  CURSE_EFFECTS: [
    "next_3_forces_r",
    "next_5_forces_r",
    "disable_evolution_24h",
    "halve_sr_chance",
  ] as const,
};

export const OVERCLOCK_CONFIG = {
  SSR_WEIGHT_MULTIPLIER: 2.0,
  UR_WEIGHT_MULTIPLIER: 2.0,
  VIRUS_CHANCE: 0.15,
  FAILURE_CHANCE: 0.20,
  CURSE_DURATION: 3,
  CURSE_KEYWORD: "赛博病毒",
};

export const OVERCLOCK_WEIGHTS: Record<Rarity, number> = {
  R: 0.5,
  SR: 5,
  SSR: 40,
  UR: 200,
};
