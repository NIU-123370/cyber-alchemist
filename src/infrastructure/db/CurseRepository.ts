import { VirusAchievement, CurseState } from "../../domain/entities/Curse";
import { ICurseRepository } from "../../domain/ports/ICurseRepository";
import { query } from "@/lib/db";

export class CurseRepository implements ICurseRepository {
  async findActiveVirus(sessionId: string): Promise<VirusAchievement | null> {
    const result = await query(
      "SELECT * FROM virus_achievements WHERE session_id = $1 AND cured = FALSE ORDER BY created_at DESC LIMIT 1",
      [sessionId]
    );
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async findAllViruses(sessionId: string): Promise<VirusAchievement[]> {
    const result = await query(
      "SELECT * FROM virus_achievements WHERE session_id = $1 ORDER BY created_at DESC",
      [sessionId]
    );
    return result.rows.map((r: any) => this.toEntity(r));
  }

  async saveVirus(virus: Omit<VirusAchievement, "id" | "createdAt">): Promise<VirusAchievement> {
    const result = await query(
      `INSERT INTO virus_achievements (achievement_id, session_id, curse_text, curse_duration, cured, cured_by_session_id, cured_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [virus.achievementId, virus.sessionId, virus.curseText, virus.curseDuration, virus.cured, virus.curedBySessionId, virus.curedAt]
    );
    return this.toEntity(result.rows[0]);
  }

  async cureVirus(virusId: number, curedBySessionId: string): Promise<void> {
    await query(
      "UPDATE virus_achievements SET cured = TRUE, cured_by_session_id = $1, cured_at = NOW() WHERE id = $2",
      [curedBySessionId, virusId]
    );
  }

  async getCurseState(sessionId: string): Promise<CurseState> {
    const result = await query(
      "SELECT active_curse, curse_remaining_forges FROM sessions WHERE id = $1",
      [sessionId]
    );
    if (result.rows.length === 0) return { activeCurse: null, curseRemainingForges: 0 };
    return {
      activeCurse: result.rows[0].active_curse || null,
      curseRemainingForges: parseInt(result.rows[0].curse_remaining_forges) || 0,
    };
  }

  async applyCurse(sessionId: string, curseText: string, duration: number): Promise<void> {
    await query(
      "UPDATE sessions SET active_curse = $1, curse_remaining_forges = $2 WHERE id = $3",
      [curseText, duration, sessionId]
    );
  }

  async decrementCurse(sessionId: string): Promise<void> {
    await query(
      `UPDATE sessions
       SET curse_remaining_forges = GREATEST(curse_remaining_forges - 1, 0),
           active_curse = CASE WHEN curse_remaining_forges <= 1 THEN NULL ELSE active_curse END
       WHERE id = $1`,
      [sessionId]
    );
  }

  async clearCurse(sessionId: string): Promise<void> {
    await query(
      "UPDATE sessions SET active_curse = NULL, curse_remaining_forges = 0 WHERE id = $1",
      [sessionId]
    );
  }

  private toEntity(row: any): VirusAchievement {
    return {
      id: row.id,
      achievementId: row.achievement_id,
      sessionId: row.session_id,
      curseText: row.curse_text,
      curseDuration: row.curse_duration,
      cured: row.cured || false,
      curedBySessionId: row.cured_by_session_id,
      curedAt: row.cured_at ? new Date(row.cured_at) : null,
      createdAt: new Date(row.created_at),
    };
  }
}
