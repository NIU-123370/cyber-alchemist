import { CyberpsychosisState } from "../../domain/entities/Cyberpsychosis";
import { ICyberpsychosisRepository } from "../../domain/ports/ICyberpsychosisRepository";
import { query } from "@/lib/db";

export class CyberpsychosisRepository implements ICyberpsychosisRepository {
  async findBySession(sessionId: string): Promise<CyberpsychosisState | null> {
    const result = await query(
      "SELECT * FROM cyberpsychosis_state WHERE session_id = $1",
      [sessionId]
    );
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async upsert(state: Omit<CyberpsychosisState, "id" | "createdAt" | "updatedAt">): Promise<CyberpsychosisState> {
    const result = await query(
      `INSERT INTO cyberpsychosis_state (session_id, psychosis_level, consecutive_negative_days, total_negative_inputs, is_active, last_check_date, recovery_count)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (session_id) DO UPDATE SET
         psychosis_level = EXCLUDED.psychosis_level,
         consecutive_negative_days = EXCLUDED.consecutive_negative_days,
         total_negative_inputs = EXCLUDED.total_negative_inputs,
         is_active = EXCLUDED.is_active,
         last_check_date = EXCLUDED.last_check_date,
         recovery_count = EXCLUDED.recovery_count,
         updated_at = NOW()
       RETURNING *`,
      [
        state.sessionId,
        state.psychosisLevel,
        state.consecutiveNegativeDays,
        state.totalNegativeInputs,
        state.isActive,
        state.lastCheckDate,
        state.recoveryCount,
      ]
    );
    return this.toEntity(result.rows[0]);
  }

  async incrementRecovery(sessionId: string): Promise<void> {
    await query(
      "UPDATE cyberpsychosis_state SET recovery_count = recovery_count + 1, updated_at = NOW() WHERE session_id = $1",
      [sessionId]
    );
  }

  private toEntity(row: any): CyberpsychosisState {
    return {
      id: row.id,
      sessionId: row.session_id,
      psychosisLevel: row.psychosis_level,
      consecutiveNegativeDays: row.consecutive_negative_days,
      totalNegativeInputs: row.total_negative_inputs,
      isActive: row.is_active,
      lastCheckDate: row.last_check_date ? new Date(row.last_check_date) : null,
      recoveryCount: row.recovery_count,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
