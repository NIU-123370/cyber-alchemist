export interface MarketTrend {
  id: number;
  trendDate: Date;
  category: string;
  achievementCount: number;
  avgRarityWeight: number;
  priceMultiplier: number;
}

export interface MarketPrice {
  category: string;
  currentPrice: number;
  priceChange: number; // percentage change from yesterday
  achievementCount: number;
  weekAvg: number;
  trend: "up" | "down" | "stable";
}

export const MARKET_CONFIG = {
  BASE_PRICES: {
    "牛马系列": 10,
    "生存系列": 12,
    "社交系列": 15,
    "自律系列": 20,
    "摆烂系列": 8,
    "隐藏系列": 100,
    "病毒系列": 5,
  } as Record<string, number>,
  REWRITE_FEE: 100, // emotion points
  PRICE_CHANGE_THRESHOLD: 0.1, // 10% change threshold for trend arrows
  FLOOD_PENALTY_MULTIPLIER: 0.5, // Price drops to 50% when category is flooded
  SCARCITY_BONUS_MULTIPLIER: 2.0, // Price doubles when category is scarce
};
