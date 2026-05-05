import { Achievement, AchievementResult, Rarity } from "../entities/Achievement";

export interface IAchievementRepository {
  findById(id: number): Promise<Achievement | null>;
  findBySession(sessionId: string, limit?: number, offset?: number): Promise<Achievement[]>;
  findByCategory(sessionId: string, category: string): Promise<Achievement[]>;
  countByCategory(sessionId: string): Promise<Record<string, number>>;
  countByRarity(sessionId: string): Promise<Record<Rarity, number>>;
  save(achievement: Omit<Achievement, "id" | "createdAt">): Promise<Achievement>;
  updateRarity(id: number, rarity: Rarity, evolutionLevel: number, inputText?: string): Promise<void>;
  findSimilar(sessionId: string, category: string, keywords: string[]): Promise<Achievement | null>;
  markConsumed(ids: number[]): Promise<void>;
  findConsumable(sessionId: string): Promise<Achievement[]>;
  findRecent(since: Date, limit?: number): Promise<Achievement[]>;
}
