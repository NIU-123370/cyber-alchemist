import { Rarity } from "./Achievement";

export interface AchievementCollection {
  id: number;
  name: string;
  description: string;
  category: string | null;
  requiredCount: number;
  rewardRarity: Rarity;
  icon: string;
}

export interface UserCollection {
  id: number;
  sessionId: string;
  collectionId: number;
  unlockedAt: Date;
}

export interface CollectionProgress extends AchievementCollection {
  unlocked: boolean;
  unlockedAt: Date | null;
  progress: number;
}
