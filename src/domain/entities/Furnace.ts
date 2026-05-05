import { Rarity } from "./Achievement";

export interface FurnaceRequest {
  sessionId: string;
  achievementIds: number[];
}

export interface FurnaceResult {
  achievement: {
    id: number;
    rarity: Rarity;
    name: string;
    comment: string;
    systemComment: string;
    keywords: string[];
    category: string;
    badgeIndex: number;
  };
  consumedIds: number[];
}

export const FURNACE_CONFIG = {
  MIN_INPUTS: 3,
  MAX_INPUTS: 5,
  REQUIRED_RARITY: "R" as Rarity,
  COOLDOWN_HOURS: 24,
  OUTPUT_WEIGHTS: { SR: 0.7, SSR: 0.3 },
};
