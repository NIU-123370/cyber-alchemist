import { ActivityFeedEntry, IActivityFeedRepository } from "../../domain/ports/IActivityFeedRepository";
import { query } from "@/lib/db";

export class ActivityFeedRepository implements IActivityFeedRepository {
  async addEntry(sessionId: string, achievementId: number): Promise<void> {
    await query(
      "INSERT INTO activity_feed (session_id, achievement_id) VALUES ($1, $2)",
      [sessionId, achievementId]
    );
  }

  async getFeed(viewerSessionId: string, limit: number, offset: number): Promise<ActivityFeedEntry[]> {
    const result = await query(
      `SELECT af.id, af.session_id as "userId",
              COALESCE(s.nickname, '匿名行者') as nickname,
              af.achievement_id as "achievementId",
              a.name as "achievementName",
              a.rarity,
              af.created_at as "createdAt"
       FROM activity_feed af
       JOIN follows f ON af.session_id = f.following_id
       LEFT JOIN sessions s ON af.session_id = s.id
       LEFT JOIN achievements a ON af.achievement_id = a.id
       WHERE f.follower_id = $1
       ORDER BY af.created_at DESC
       LIMIT $2 OFFSET $3`,
      [viewerSessionId, limit, offset]
    );
    return result.rows.map((r: any) => ({
      id: r.id,
      userId: r.userId,
      nickname: r.nickname,
      achievementId: r.achievementId,
      achievementName: r.achievementName,
      rarity: r.rarity,
      createdAt: new Date(r.createdAt),
    }));
  }

  async getFeedCount(viewerSessionId: string): Promise<number> {
    const result = await query(
      `SELECT COUNT(*) as total
       FROM activity_feed af
       JOIN follows f ON af.session_id = f.following_id
       WHERE f.follower_id = $1`,
      [viewerSessionId]
    );
    return parseInt(result.rows[0]?.total) || 0;
  }
}
