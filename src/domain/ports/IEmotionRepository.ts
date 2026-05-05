import { EmotionRecord, EmotionTrend, EmotionStats } from "../entities/Emotion";

export interface EmotionRecordWithAchievement extends EmotionRecord {
  achievementName: string;
  rarity: string;
}

export interface IEmotionRepository {
  save(record: Omit<EmotionRecord, "id" | "createdAt">): Promise<void>;
  findBySession(sessionId: string, days: number): Promise<EmotionRecord[]>;
  findBySessionWithAchievement(sessionId: string, days: number): Promise<EmotionRecordWithAchievement[]>;
  getDailyTrend(sessionId: string, days: number): Promise<EmotionTrend[]>;
  getStats(sessionId: string, days: number): Promise<EmotionStats>;
}
