export interface DailyNews {
  id: number;
  newsDate: Date;
  headline: string;
  body: string;
  featuredSessionId: string | null;
  featuredAchievementId: number | null;
  buffType: string | null;
  buffTarget: string | null;
  buffMultiplier: number;
  buffDescription: string | null;
  createdAt: Date;
}

export interface NewsBuff {
  buffType: string;
  buffTarget: string;
  buffMultiplier: number;
  buffDescription: string;
}

export const NEWS_CONFIG = {
  GENERATION_HOUR: 6,
  BUFF_TYPES: ["category_boost", "rarity_boost"] as const,
  MAX_BUFF_MULTIPLIER: 1.5,
  MIN_BUFF_MULTIPLIER: 1.1,
};
