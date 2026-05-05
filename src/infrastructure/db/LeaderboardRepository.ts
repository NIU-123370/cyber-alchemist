import { LeaderboardEntry, ILeaderboardRepository } from "../../domain/ports/ILeaderboardRepository";
import { query } from "@/lib/db";

export class LeaderboardRepository implements ILeaderboardRepository {
  async refresh(sessionId: string): Promise<void> {
    await query(
      `INSERT INTO leaderboard_cache (session_id, nickname, total_achievements, ur_count, ssr_count, sr_count, r_count, weighted_score, updated_at)
       SELECT
         a.session_id,
         COALESCE(s.nickname, '匿名行者'),
         COUNT(*),
         COUNT(*) FILTER (WHERE a.rarity = 'UR'),
         COUNT(*) FILTER (WHERE a.rarity = 'SSR'),
         COUNT(*) FILTER (WHERE a.rarity = 'SR'),
         COUNT(*) FILTER (WHERE a.rarity = 'R'),
         COUNT(*) FILTER (WHERE a.rarity = 'UR') * 100 +
         COUNT(*) FILTER (WHERE a.rarity = 'SSR') * 20 +
         COUNT(*) FILTER (WHERE a.rarity = 'SR') * 5 +
         COUNT(*) FILTER (WHERE a.rarity = 'R') * 1,
         NOW()
       FROM achievements a
       LEFT JOIN sessions s ON a.session_id = s.id
       WHERE a.session_id = $1
       GROUP BY a.session_id, s.nickname
       ON CONFLICT (session_id) DO UPDATE SET
         nickname = EXCLUDED.nickname,
         total_achievements = EXCLUDED.total_achievements,
         ur_count = EXCLUDED.ur_count,
         ssr_count = EXCLUDED.ssr_count,
         sr_count = EXCLUDED.sr_count,
         r_count = EXCLUDED.r_count,
         weighted_score = EXCLUDED.weighted_score,
         updated_at = NOW()`,
      [sessionId]
    );
  }

  async refreshAll(): Promise<void> {
    await query(
      `INSERT INTO leaderboard_cache (session_id, nickname, total_achievements, ur_count, ssr_count, sr_count, r_count, weighted_score, updated_at)
       SELECT
         a.session_id,
         COALESCE(s.nickname, '匿名行者'),
         COUNT(*),
         COUNT(*) FILTER (WHERE a.rarity = 'UR'),
         COUNT(*) FILTER (WHERE a.rarity = 'SSR'),
         COUNT(*) FILTER (WHERE a.rarity = 'SR'),
         COUNT(*) FILTER (WHERE a.rarity = 'R'),
         COUNT(*) FILTER (WHERE a.rarity = 'UR') * 100 +
         COUNT(*) FILTER (WHERE a.rarity = 'SSR') * 20 +
         COUNT(*) FILTER (WHERE a.rarity = 'SR') * 5 +
         COUNT(*) FILTER (WHERE a.rarity = 'R') * 1,
         NOW()
       FROM achievements a
       LEFT JOIN sessions s ON a.session_id = s.id
       GROUP BY a.session_id, s.nickname
       ON CONFLICT (session_id) DO UPDATE SET
         nickname = EXCLUDED.nickname,
         total_achievements = EXCLUDED.total_achievements,
         ur_count = EXCLUDED.ur_count,
         ssr_count = EXCLUDED.ssr_count,
         sr_count = EXCLUDED.sr_count,
         r_count = EXCLUDED.r_count,
         weighted_score = EXCLUDED.weighted_score,
         updated_at = NOW()`
    );
  }

  async getTop(type: "weighted" | "ur" | "ssr", limit: number, offset: number): Promise<LeaderboardEntry[]> {
    const orderBy = type === "weighted" ? "weighted_score" : type === "ur" ? "ur_count" : "ssr_count";
    const result = await query(
      `SELECT * FROM leaderboard_cache WHERE total_achievements >= 1 ORDER BY ${orderBy} DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows.map((r: any) => ({
      sessionId: r.session_id,
      nickname: r.nickname,
      totalAchievements: r.total_achievements,
      urCount: r.ur_count,
      ssrCount: r.ssr_count,
      srCount: r.sr_count,
      rCount: r.r_count,
      weightedScore: r.weighted_score,
    }));
  }

  async getUserRank(sessionId: string): Promise<number | null> {
    const result = await query(
      `SELECT COUNT(*) + 1 as rank FROM leaderboard_cache
       WHERE weighted_score > (SELECT weighted_score FROM leaderboard_cache WHERE session_id = $1)`,
      [sessionId]
    );
    return result.rows[0]?.rank ? parseInt(result.rows[0].rank) : null;
  }

  async getTotal(): Promise<number> {
    const result = await query(
      "SELECT COUNT(*) as total FROM leaderboard_cache WHERE total_achievements >= 1",
      []
    );
    return parseInt(result.rows[0]?.total) || 0;
  }
}
