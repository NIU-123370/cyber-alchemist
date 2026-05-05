import { DailyCheckin, IDailyCheckinRepository } from "../../domain/ports/IDailyCheckinRepository";
import { query } from "@/lib/db";

export class DailyCheckinRepository implements IDailyCheckinRepository {
  async findByDate(sessionId: string, date: string): Promise<DailyCheckin | null> {
    const result = await query(
      "SELECT * FROM daily_checkins WHERE session_id = $1 AND checkin_date = $2",
      [sessionId, date]
    );
    if (result.rows.length === 0) return null;
    const row = result.rows[0];
    return {
      id: row.id,
      sessionId: row.session_id,
      checkinDate: row.checkin_date,
      achievementIds: JSON.parse(row.achievement_ids || "[]"),
      claimed: row.claimed === true,
    };
  }

  async save(checkin: Omit<DailyCheckin, "id">): Promise<void> {
    await query(
      `INSERT INTO daily_checkins (session_id, checkin_date, achievement_ids, claimed)
       VALUES ($1, $2, $3, $4)`,
      [checkin.sessionId, checkin.checkinDate, JSON.stringify(checkin.achievementIds), checkin.claimed]
    );
  }

  async claim(sessionId: string, date: string): Promise<boolean> {
    const result = await query(
      `UPDATE daily_checkins SET claimed = TRUE
       WHERE session_id = $1 AND checkin_date = $2 AND claimed = FALSE
       RETURNING id`,
      [sessionId, date]
    );
    return (result.rowCount ?? 0) > 0;
  }
}
