import { AchievementResult } from "../entities/Achievement";
import { AIModel } from "../constants/models";
export type { AIModel };

export interface IAIService {
  forgeAchievement(inputText: string, modelId?: string): Promise<AchievementResult>;
  fuseAchievements(inputs: { name: string; keywords: string[]; category: string }[]): Promise<AchievementResult>;
  generateStoryline(achievements: { name: string; comment: string; rarity: string }[]): Promise<string>;
  generateDailyAchievements(): AchievementResult[];
  getAvailableModels(): AIModel[];
  generateDailyNews(stats: {
    totalForges: number;
    urForges: { name: string; sessionId: string; nickname: string }[];
    ssrForges: { name: string; sessionId: string; nickname: string }[];
    topCategories: { category: string; count: number }[];
    activeChallenges: string[];
    virusEvents: { name: string; sessionId: string }[];
  }): Promise<{ headline: string; body: string; buffType: string; buffTarget: string; buffMultiplier: number; buffDescription: string }>;
  generateMemoryEcho(category: string, achievements: { name: string; comment: string; rarity: string }[]): Promise<{ storyText: string; choiceA: string; choiceB: string }>;
}
