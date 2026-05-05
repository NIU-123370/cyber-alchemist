import { AchievementCollection, CollectionProgress } from "../entities/Collection";

export interface ICollectionRepository {
  findAll(): Promise<AchievementCollection[]>;
  findByCategory(category: string): Promise<AchievementCollection[]>;
  getUserProgress(sessionId: string): Promise<CollectionProgress[]>;
  unlock(sessionId: string, collectionId: number): Promise<void>;
  isUnlocked(sessionId: string, collectionId: number): Promise<boolean>;
}
