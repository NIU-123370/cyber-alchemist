import { Session, SessionStats } from "../../domain/entities/Session";
import { ISessionRepository } from "../../domain/ports/ISessionRepository";
import { query } from "@/lib/db";

export class SessionRepository implements ISessionRepository {
  async findById(id: string): Promise<Session | null> {
    const result = await query("SELECT * FROM sessions WHERE id = $1", [id]);
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async create(session: Pick<Session, "id" | "nickname">): Promise<Session> {
    const result = await query(
      `INSERT INTO sessions (id, nickname) VALUES ($1, $2)
       ON CONFLICT (id) DO UPDATE SET nickname = $2
       RETURNING *`,
      [session.id, session.nickname]
    );
    return this.toEntity(result.rows[0]);
  }

  async updateProfile(id: string, nickname: string, avatarSeed?: string): Promise<void> {
    await query(
      "UPDATE sessions SET nickname = $1, avatar_seed = COALESCE($2, avatar_seed) WHERE id = $3",
      [nickname, avatarSeed, id]
    );
  }

  async getStats(sessionId: string): Promise<SessionStats> {
    const [achievementStats, followStats] = await Promise.all([
      query(
        `SELECT
           COUNT(*) as total,
           COUNT(*) FILTER (WHERE rarity = 'UR') as ur,
           COUNT(*) FILTER (WHERE rarity = 'SSR') as ssr,
           COUNT(*) FILTER (WHERE rarity = 'SR') as sr,
           COUNT(*) FILTER (WHERE rarity = 'R') as r
         FROM achievements WHERE session_id = $1`,
        [sessionId]
      ),
      query(
        `SELECT
           (SELECT COUNT(*) FROM follows WHERE following_id = $1) as followers,
           (SELECT COUNT(*) FROM follows WHERE follower_id = $1) as following`,
        [sessionId]
      ),
    ]);

    const a = achievementStats.rows[0];
    const f = followStats.rows[0];
    const ur = parseInt(a.ur) || 0;
    const ssr = parseInt(a.ssr) || 0;
    const sr = parseInt(a.sr) || 0;
    const r = parseInt(a.r) || 0;

    return {
      totalAchievements: parseInt(a.total) || 0,
      urCount: ur,
      ssrCount: ssr,
      srCount: sr,
      rCount: r,
      weightedScore: ur * 100 + ssr * 20 + sr * 5 + r,
      followerCount: parseInt(f.followers) || 0,
      followingCount: parseInt(f.following) || 0,
    };
  }

  private toEntity(row: any): Session {
    return {
      id: row.id,
      nickname: row.nickname,
      avatarSeed: row.avatar_seed || "",
      bio: row.bio || "",
      customTitle: row.custom_title || null,
      customBackground: row.custom_background || null,
      createdAt: new Date(row.created_at),
    };
  }

  async getLastFurnaceTime(sessionId: string): Promise<Date | null> {
    const result = await query(
      "SELECT last_furnace_at FROM sessions WHERE id = $1",
      [sessionId]
    );
    return result.rows[0]?.last_furnace_at || null;
  }

  async updateLastFurnaceTime(sessionId: string): Promise<void> {
    await query(
      "UPDATE sessions SET last_furnace_at = NOW() WHERE id = $1",
      [sessionId]
    );
  }

  async updateCustomization(sessionId: string, customTitle?: string, customBackground?: string): Promise<void> {
    await query(
      `UPDATE sessions SET
        custom_title = COALESCE($2, custom_title),
        custom_background = COALESCE($3, custom_background)
       WHERE id = $1`,
      [sessionId, customTitle, customBackground]
    );
  }
}
