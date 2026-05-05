import { ISignalLeakRepository } from "@/domain/ports/ISignalLeakRepository";
import { SignalLeak, SignalLeakWithDetails } from "@/domain/entities/SignalLeak";
import { query } from "@/lib/db";

export class SignalLeakRepository implements ISignalLeakRepository {
  async findById(id: number): Promise<SignalLeak | null> {
    const result = await query("SELECT * FROM signal_leaks WHERE id = $1", [id]);
    return result.rows[0] ? this.toEntity(result.rows[0]) : null;
  }

  async findPendingByUser(sessionId: string): Promise<SignalLeakWithDetails[]> {
    const result = await query(
      `SELECT sl.*, a.name as achievement_name, a.rarity as achievement_rarity,
              a.comment as achievement_comment, s.nickname as source_nickname
       FROM signal_leaks sl
       JOIN achievements a ON sl.achievement_id = a.id
       JOIN sessions s ON sl.source_session_id = s.id
       WHERE sl.intercepted_by = $1 AND sl.decoded = false
       ORDER BY sl.created_at DESC
       LIMIT 10`,
      [sessionId]
    );
    return result.rows.map((r: any) => ({
      ...this.toEntity(r),
      achievementName: r.achievement_name,
      achievementRarity: r.achievement_rarity,
      achievementComment: r.achievement_comment,
      sourceNickname: r.source_nickname,
    }));
  }

  async countPendingByUser(sessionId: string): Promise<number> {
    const result = await query(
      "SELECT COUNT(*) as count FROM signal_leaks WHERE intercepted_by = $1 AND decoded = false",
      [sessionId]
    );
    return parseInt(result.rows[0].count);
  }

  async create(leak: Omit<SignalLeak, "id" | "createdAt">): Promise<SignalLeak> {
    const result = await query(
      `INSERT INTO signal_leaks (achievement_id, source_session_id, intercepted_by, leak_score)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [leak.achievementId, leak.sourceSessionId, leak.interceptedBy, leak.leakScore]
    );
    return this.toEntity(result.rows[0]);
  }

  async markDecoded(id: number, interceptedBy: string): Promise<void> {
    await query(
      "UPDATE signal_leaks SET decoded = true, decoded_at = NOW(), intercepted_by = $2 WHERE id = $1",
      [id, interceptedBy]
    );
  }

  async findRandomUnintercepted(excludeSessionId: string): Promise<SignalLeak | null> {
    const result = await query(
      `SELECT * FROM signal_leaks
       WHERE intercepted_by IS NULL AND source_session_id != $1
       ORDER BY RANDOM() LIMIT 1`,
      [excludeSessionId]
    );
    return result.rows[0] ? this.toEntity(result.rows[0]) : null;
  }

  private toEntity(row: any): SignalLeak {
    return {
      id: row.id,
      achievementId: row.achievement_id,
      sourceSessionId: row.source_session_id,
      interceptedBy: row.intercepted_by,
      leakScore: parseFloat(row.leak_score),
      decoded: row.decoded,
      decodedAt: row.decoded_at ? new Date(row.decoded_at) : null,
      createdAt: new Date(row.created_at),
    };
  }
}
