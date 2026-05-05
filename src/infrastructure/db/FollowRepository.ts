import { FollowStatus, FollowerInfo, IFollowRepository } from "../../domain/ports/IFollowRepository";
import { query } from "@/lib/db";

export class FollowRepository implements IFollowRepository {
  async follow(followerId: string, followingId: string): Promise<void> {
    await query(
      `INSERT INTO follows (follower_id, following_id) VALUES ($1, $2)
       ON CONFLICT (follower_id, following_id) DO NOTHING`,
      [followerId, followingId]
    );
  }

  async unfollow(followerId: string, followingId: string): Promise<void> {
    await query(
      "DELETE FROM follows WHERE follower_id = $1 AND following_id = $2",
      [followerId, followingId]
    );
  }

  async getStatus(sessionId: string, targetId: string): Promise<FollowStatus> {
    const [following, followedBy] = await Promise.all([
      query(
        "SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2",
        [sessionId, targetId]
      ),
      query(
        "SELECT 1 FROM follows WHERE follower_id = $1 AND following_id = $2",
        [targetId, sessionId]
      ),
    ]);
    const isFollowing = following.rows.length > 0;
    const isFollowedBy = followedBy.rows.length > 0;
    return {
      following: isFollowing,
      followedBy: isFollowedBy,
      isMutual: isFollowing && isFollowedBy,
    };
  }

  async getFollowers(sessionId: string, limit: number, offset: number): Promise<{ users: FollowerInfo[]; total: number }> {
    const result = await query(
      `SELECT s.id, s.nickname, s.avatar_seed,
              COALESCE(lc.total_achievements, 0) as total_achievements
       FROM sessions s
       JOIN follows f ON s.id = f.follower_id
       LEFT JOIN leaderboard_cache lc ON s.id = lc.session_id
       WHERE f.following_id = $1
       ORDER BY f.created_at DESC
       LIMIT $2 OFFSET $3`,
      [sessionId, limit, offset]
    );
    const countResult = await query(
      "SELECT COUNT(*) as total FROM follows WHERE following_id = $1",
      [sessionId]
    );
    return {
      users: result.rows.map((row: any) => ({
        sessionId: row.id,
        nickname: row.nickname || "匿名行者",
        avatarSeed: row.avatar_seed || row.id,
        totalAchievements: Number(row.total_achievements),
      })),
      total: Number(countResult.rows[0]?.total) || 0,
    };
  }

  async getFollowing(sessionId: string, limit: number, offset: number): Promise<{ users: FollowerInfo[]; total: number }> {
    const result = await query(
      `SELECT s.id, s.nickname, s.avatar_seed,
              COALESCE(lc.total_achievements, 0) as total_achievements
       FROM sessions s
       JOIN follows f ON s.id = f.following_id
       LEFT JOIN leaderboard_cache lc ON s.id = lc.session_id
       WHERE f.follower_id = $1
       ORDER BY f.created_at DESC
       LIMIT $2 OFFSET $3`,
      [sessionId, limit, offset]
    );
    const countResult = await query(
      "SELECT COUNT(*) as total FROM follows WHERE follower_id = $1",
      [sessionId]
    );
    return {
      users: result.rows.map((row: any) => ({
        sessionId: row.id,
        nickname: row.nickname || "匿名行者",
        avatarSeed: row.avatar_seed || row.id,
        totalAchievements: Number(row.total_achievements),
      })),
      total: Number(countResult.rows[0]?.total) || 0,
    };
  }
}
