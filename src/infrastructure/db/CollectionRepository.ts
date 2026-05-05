import { AchievementCollection, CollectionProgress } from "../../domain/entities/Collection";
import { ICollectionRepository } from "../../domain/ports/ICollectionRepository";
import { query } from "@/lib/db";

export class CollectionRepository implements ICollectionRepository {
  async findAll(): Promise<AchievementCollection[]> {
    const result = await query("SELECT * FROM achievement_collections ORDER BY id", []);
    return result.rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      category: r.category,
      requiredCount: r.required_count,
      rewardRarity: r.reward_rarity,
      icon: r.icon,
    }));
  }

  async findByCategory(category: string): Promise<AchievementCollection[]> {
    const result = await query(
      "SELECT * FROM achievement_collections WHERE category = $1",
      [category]
    );
    return result.rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      category: r.category,
      requiredCount: r.required_count,
      rewardRarity: r.reward_rarity,
      icon: r.icon,
    }));
  }

  async getUserProgress(sessionId: string): Promise<CollectionProgress[]> {
    const collections = await this.findAll();
    const progress: CollectionProgress[] = [];

    for (const col of collections) {
      let achievementCount = 0;
      if (col.category) {
        const countResult = await query(
          "SELECT COUNT(*) as cnt FROM achievements WHERE session_id = $1 AND category = $2",
          [sessionId, col.category]
        );
        achievementCount = parseInt(countResult.rows[0].cnt);
      } else {
        const countResult = await query(
          "SELECT COUNT(*) as cnt FROM achievements WHERE session_id = $1",
          [sessionId]
        );
        achievementCount = parseInt(countResult.rows[0].cnt);
      }

      const unlockedResult = await query(
        "SELECT unlocked_at FROM user_collections WHERE session_id = $1 AND collection_id = $2",
        [sessionId, col.id]
      );

      progress.push({
        ...col,
        unlocked: unlockedResult.rows.length > 0,
        unlockedAt: unlockedResult.rows[0]?.unlocked_at ? new Date(unlockedResult.rows[0].unlocked_at) : null,
        progress: achievementCount,
      });
    }

    return progress;
  }

  async unlock(sessionId: string, collectionId: number): Promise<void> {
    await query(
      "INSERT INTO user_collections (session_id, collection_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [sessionId, collectionId]
    );
  }

  async isUnlocked(sessionId: string, collectionId: number): Promise<boolean> {
    const result = await query(
      "SELECT id FROM user_collections WHERE session_id = $1 AND collection_id = $2",
      [sessionId, collectionId]
    );
    return result.rows.length > 0;
  }
}
