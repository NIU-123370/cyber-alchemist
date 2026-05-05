import { MemoryEcho } from "../../domain/entities/MemoryEcho";
import { IMemoryEchoRepository } from "../../domain/ports/IMemoryEchoRepository";
import { query } from "@/lib/db";

export class MemoryEchoRepository implements IMemoryEchoRepository {
  async findBySessionAndCategory(sessionId: string, category: string): Promise<MemoryEcho | null> {
    const result = await query(
      "SELECT * FROM memory_echoes WHERE session_id = $1 AND category = $2",
      [sessionId, category]
    );
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async findBySession(sessionId: string): Promise<MemoryEcho[]> {
    const result = await query(
      "SELECT * FROM memory_echoes WHERE session_id = $1 ORDER BY created_at DESC",
      [sessionId]
    );
    return result.rows.map((r: any) => this.toEntity(r));
  }

  async save(echo: Omit<MemoryEcho, "id" | "createdAt">): Promise<MemoryEcho> {
    const result = await query(
      `INSERT INTO memory_echoes (session_id, category, story_text, choice_made, reward_title, reward_background)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [echo.sessionId, echo.category, echo.storyText, echo.choiceMade, echo.rewardTitle, echo.rewardBackground]
    );
    return this.toEntity(result.rows[0]);
  }

  async updateChoice(echoId: number, choiceMade: string, rewardTitle: string, rewardBackground: string): Promise<void> {
    await query(
      "UPDATE memory_echoes SET choice_made = $1, reward_title = $2, reward_background = $3 WHERE id = $4",
      [choiceMade, rewardTitle, rewardBackground, echoId]
    );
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

  private toEntity(row: any): MemoryEcho {
    return {
      id: row.id,
      sessionId: row.session_id,
      category: row.category,
      storyText: row.story_text,
      choiceMade: row.choice_made,
      rewardTitle: row.reward_title,
      rewardBackground: row.reward_background,
      createdAt: new Date(row.created_at),
    };
  }
}
