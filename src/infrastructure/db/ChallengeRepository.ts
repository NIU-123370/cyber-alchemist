import { Challenge, ChallengeEntry } from "../../domain/entities/Challenge";
import { IChallengeRepository } from "../../domain/ports/IChallengeRepository";
import { query } from "@/lib/db";

export class ChallengeRepository implements IChallengeRepository {
  async findActive(): Promise<Challenge | null> {
    const result = await query(
      `SELECT c.*, (SELECT COUNT(DISTINCT session_id) FROM challenge_entries WHERE challenge_id = c.id) as participant_count
       FROM challenges c
       WHERE c.is_active = TRUE AND c.end_date >= CURRENT_DATE
       ORDER BY c.start_date DESC LIMIT 1`,
      []
    );
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async findById(id: number): Promise<Challenge | null> {
    const result = await query("SELECT * FROM challenges WHERE id = $1", [id]);
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async addEntry(entry: Omit<ChallengeEntry, "id" | "createdAt">): Promise<void> {
    await query(
      `INSERT INTO challenge_entries (challenge_id, session_id, achievement_id)
       VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
      [entry.challengeId, entry.sessionId, entry.achievementId]
    );
  }

  async getLeaderboard(challengeId: number): Promise<{ sessionId: string; nickname: string; count: number; rank: number }[]> {
    const result = await query(
      `SELECT ce.session_id, s.nickname, COUNT(*) as count,
         RANK() OVER (ORDER BY COUNT(*) DESC) as rank
       FROM challenge_entries ce
       JOIN sessions s ON ce.session_id = s.id
       WHERE ce.challenge_id = $1
       GROUP BY ce.session_id, s.nickname
       ORDER BY rank
       LIMIT 50`,
      [challengeId]
    );
    return result.rows.map((r: any) => ({
      sessionId: r.session_id,
      nickname: r.nickname,
      count: parseInt(r.count),
      rank: parseInt(r.rank),
    }));
  }

  matchesTheme(keywords: string[], themeKeywords: string[]): boolean {
    return keywords.some((kw) =>
      themeKeywords.some((tk) => kw.includes(tk) || tk.includes(kw))
    );
  }

  async addVote(challengeId: number, sessionId: string, achievementId: number): Promise<void> {
    await query(
      `INSERT INTO challenge_votes (challenge_id, session_id, achievement_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (challenge_id, session_id) DO UPDATE SET achievement_id = $3, created_at = NOW()`,
      [challengeId, sessionId, achievementId]
    );
  }

  async getVotingLeaderboard(challengeId: number): Promise<{ achievementId: number; name: string; sessionId: string; nickname: string; voteCount: number }[]> {
    const result = await query(
      `SELECT cv.achievement_id, a.name, a.session_id, s.nickname, COUNT(*) as vote_count
       FROM challenge_votes cv
       JOIN achievements a ON cv.achievement_id = a.id
       JOIN sessions s ON a.session_id = s.id
       WHERE cv.challenge_id = $1
       GROUP BY cv.achievement_id, a.name, a.session_id, s.nickname
       ORDER BY vote_count DESC
       LIMIT 20`,
      [challengeId]
    );
    return result.rows.map((r: any) => ({
      achievementId: r.achievement_id,
      name: r.name,
      sessionId: r.session_id,
      nickname: r.nickname,
      voteCount: parseInt(r.vote_count),
    }));
  }

  async getEntryOwner(achievementId: number): Promise<string | null> {
    const result = await query(
      "SELECT session_id FROM achievements WHERE id = $1",
      [achievementId]
    );
    return result.rows[0]?.session_id || null;
  }

  private parseKeywords(raw: any): string[] {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return raw.split(",").map((k: string) => k.trim()).filter(Boolean);
      }
    }
    return [];
  }

  private toEntity(row: any): Challenge {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      themeKeywords: this.parseKeywords(row.theme_keywords),
      bonusRarity: row.bonus_rarity,
      startDate: new Date(row.start_date),
      endDate: new Date(row.end_date),
      isActive: row.is_active,
      participantCount: parseInt(row.participant_count) || 0,
    };
  }
}
