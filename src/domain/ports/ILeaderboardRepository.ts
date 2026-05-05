import { Rarity } from "../entities/Achievement";

export interface LeaderboardEntry {
  sessionId: string;
  nickname: string;
  totalAchievements: number;
  urCount: number;
  ssrCount: number;
  srCount: number;
  rCount: number;
  weightedScore: number;
}

export interface ILeaderboardRepository {
  refresh(sessionId: string): Promise<void>;
  refreshAll(): Promise<void>;
  getTop(type: "weighted" | "ur" | "ssr", limit: number, offset: number): Promise<LeaderboardEntry[]>;
  getUserRank(sessionId: string): Promise<number | null>;
  getTotal(): Promise<number>;
}
