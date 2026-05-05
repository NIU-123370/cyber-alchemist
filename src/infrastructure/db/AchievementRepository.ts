import { Achievement, Rarity } from "../../domain/entities/Achievement";
import { IAchievementRepository } from "../../domain/ports/IAchievementRepository";
import { query } from "@/lib/db";

export class AchievementRepository implements IAchievementRepository {
  async findById(id: number): Promise<Achievement | null> {
    const result = await query("SELECT * FROM achievements WHERE id = $1", [id]);
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async findBySession(sessionId: string, limit = 50, offset = 0): Promise<Achievement[]> {
    const result = await query(
      "SELECT * FROM achievements WHERE session_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",
      [sessionId, limit, offset]
    );
    return result.rows.map((r: any) => this.toEntity(r));
  }

  async findByCategory(sessionId: string, category: string): Promise<Achievement[]> {
    const result = await query(
      "SELECT * FROM achievements WHERE session_id = $1 AND category = $2 ORDER BY created_at DESC",
      [sessionId, category]
    );
    return result.rows.map((r: any) => this.toEntity(r));
  }

  async countByCategory(sessionId: string): Promise<Record<string, number>> {
    const result = await query(
      "SELECT category, COUNT(*) as cnt FROM achievements WHERE session_id = $1 GROUP BY category",
      [sessionId]
    );
    const counts: Record<string, number> = {};
    for (const row of result.rows) {
      counts[row.category] = parseInt(row.cnt);
    }
    return counts;
  }

  async countByRarity(sessionId: string): Promise<Record<Rarity, number>> {
    const result = await query(
      "SELECT rarity, COUNT(*) as cnt FROM achievements WHERE session_id = $1 GROUP BY rarity",
      [sessionId]
    );
    const counts: Record<Rarity, number> = { R: 0, SR: 0, SSR: 0, UR: 0 };
    for (const row of result.rows) {
      counts[row.rarity as Rarity] = parseInt(row.cnt);
    }
    return counts;
  }

  async save(achievement: Omit<Achievement, "id" | "createdAt">): Promise<Achievement> {
    const result = await query(
      `INSERT INTO achievements (session_id, input_text, rarity, name, comment, keywords, category, badge_index, evolution_level, base_achievement_id, mutated, is_virus, curse_effect)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [
        achievement.sessionId,
        achievement.inputText,
        achievement.rarity,
        achievement.name,
        achievement.comment,
        JSON.stringify(achievement.keywords),
        achievement.category,
        achievement.badgeIndex,
        achievement.evolutionLevel,
        achievement.baseAchievementId,
        achievement.mutated || false,
        achievement.isVirus || false,
        achievement.curseEffect || null,
      ]
    );
    return this.toEntity(result.rows[0]);
  }

  async updateRarity(id: number, rarity: Rarity, evolutionLevel: number, inputText?: string): Promise<void> {
    if (inputText) {
      await query(
        "UPDATE achievements SET rarity = $1, evolution_level = $2, input_text = input_text || ' → ' || $3 WHERE id = $4",
        [rarity, evolutionLevel, inputText, id]
      );
    } else {
      await query(
        "UPDATE achievements SET rarity = $1, evolution_level = $2 WHERE id = $3",
        [rarity, evolutionLevel, id]
      );
    }
  }

  async findSimilar(sessionId: string, category: string, keywords: string[]): Promise<Achievement | null> {
    const result = await query(
      `SELECT * FROM achievements
       WHERE session_id = $1 AND category = $2 AND rarity != 'UR'
       ORDER BY created_at DESC LIMIT 20`,
      [sessionId, category]
    );

    for (const row of result.rows) {
      const existingKeywords: string[] = this.parseKeywords(row.keywords);
      const overlap = keywords.filter((kw) =>
        existingKeywords.some((ek) => kw.includes(ek) || ek.includes(kw))
      );
      if (overlap.length >= 1) {
        return this.toEntity(row);
      }
    }
    return null;
  }

  async markConsumed(ids: number[]): Promise<void> {
    await query(
      "UPDATE achievements SET consumed_at = NOW() WHERE id = ANY($1)",
      [ids]
    );
  }

  async findConsumable(sessionId: string): Promise<Achievement[]> {
    const result = await query(
      `SELECT * FROM achievements
       WHERE session_id = $1 AND rarity = 'R' AND consumed_at IS NULL AND evolution_level = 0
       ORDER BY created_at DESC`,
      [sessionId]
    );
    return result.rows.map((r: any) => this.toEntity(r));
  }

  async findRecent(since: Date, limit = 1000): Promise<Achievement[]> {
    const result = await query(
      "SELECT * FROM achievements WHERE created_at >= $1 ORDER BY created_at DESC LIMIT $2",
      [since, limit]
    );
    return result.rows.map((r: any) => this.toEntity(r));
  }

  private parseKeywords(raw: any): string[] {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // Not valid JSON — treat as comma-separated
        return raw.split(",").map((k: string) => k.trim()).filter(Boolean);
      }
    }
    return [];
  }

  private toEntity(row: any): Achievement {
    return {
      id: row.id,
      sessionId: row.session_id,
      inputText: row.input_text,
      rarity: row.rarity,
      name: row.name,
      comment: row.comment,
      keywords: this.parseKeywords(row.keywords),
      category: row.category,
      badgeIndex: row.badge_index,
      evolutionLevel: row.evolution_level || 0,
      baseAchievementId: row.base_achievement_id,
      mutated: row.mutated || false,
      consumedAt: row.consumed_at ? new Date(row.consumed_at) : null,
      isVirus: row.is_virus || false,
      curseEffect: row.curse_effect || null,
      createdAt: new Date(row.created_at),
    };
  }
}
