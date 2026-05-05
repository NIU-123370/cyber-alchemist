export type Rarity = "R" | "SR" | "SSR" | "UR";

export interface Achievement {
  id: number;
  sessionId: string;
  inputText: string;
  rarity: Rarity;
  name: string;
  comment: string;
  keywords: string[];
  category: string;
  badgeIndex: number;
  evolutionLevel: number;
  baseAchievementId: number | null;
  mutated: boolean;
  consumedAt: Date | null;
  isVirus: boolean;
  curseEffect: string | null;
  createdAt: Date;
}

export interface AchievementResult {
  rarity: Rarity;
  name: string;
  comment: string;
  systemComment: string;
  keywords: string[];
  category: string;
  emotionScore: number;
  emotionLabel: string;
}

export const RARITY_ORDER: Record<Rarity, number> = {
  R: 0,
  SR: 1,
  SSR: 2,
  UR: 3,
};

export const RARITY_WEIGHTS: Record<Rarity, number> = {
  R: 1,
  SR: 5,
  SSR: 20,
  UR: 100,
};

export function upgradeRarity(current: Rarity): Rarity | null {
  const order = RARITY_ORDER[current];
  if (order >= RARITY_ORDER.SSR) return null;
  const next = order + 1;
  return (Object.keys(RARITY_ORDER) as Rarity[]).find((r) => RARITY_ORDER[r] === next) || null;
}

export function calculateWeightedScore(rarities: Record<Rarity, number>): number {
  return Object.entries(rarities).reduce(
    (sum, [rarity, count]) => sum + (RARITY_WEIGHTS[rarity as Rarity] || 0) * count,
    0
  );
}
