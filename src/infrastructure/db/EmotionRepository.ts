import { EmotionRecord, EmotionTrend, EmotionStats } from "../../domain/entities/Emotion";
import { EmotionRecordWithAchievement, IEmotionRepository } from "../../domain/ports/IEmotionRepository";
import { query } from "@/lib/db";

export class EmotionRepository implements IEmotionRepository {
  async save(record: Omit<EmotionRecord, "id" | "createdAt">): Promise<void> {
    await query(
      "INSERT INTO emotion_records (session_id, achievement_id, emotion_score, emotion_label) VALUES ($1, $2, $3, $4)",
      [record.sessionId, record.achievementId, record.emotionScore, record.emotionLabel]
    );
  }

  async findBySession(sessionId: string, days: number): Promise<EmotionRecord[]> {
    const result = await query(
      `SELECT * FROM emotion_records
       WHERE session_id = $1 AND created_at >= NOW() - INTERVAL '1 day' * $2
       ORDER BY created_at DESC`,
      [sessionId, days]
    );
    return result.rows.map((r: any) => ({
      id: r.id,
      sessionId: r.session_id,
      achievementId: r.achievement_id,
      emotionScore: r.emotion_score,
      emotionLabel: r.emotion_label,
      createdAt: new Date(r.created_at),
    }));
  }

  async findBySessionWithAchievement(sessionId: string, days: number): Promise<EmotionRecordWithAchievement[]> {
    const result = await query(
      `SELECT er.emotion_score, er.emotion_label, er.created_at, a.name as achievement_name, a.rarity
       FROM emotion_records er
       JOIN achievements a ON er.achievement_id = a.id
       WHERE er.session_id = $1 AND er.created_at >= NOW() - INTERVAL '1 day' * $2
       ORDER BY er.created_at DESC`,
      [sessionId, days]
    );
    return result.rows.map((r: any) => ({
      id: 0,
      sessionId,
      achievementId: 0,
      emotionScore: r.emotion_score,
      emotionLabel: r.emotion_label,
      createdAt: new Date(r.created_at),
      achievementName: r.achievement_name,
      rarity: r.rarity,
    }));
  }

  async getDailyTrend(sessionId: string, days: number): Promise<EmotionTrend[]> {
    const result = await query(
      `SELECT DATE(created_at) as date, AVG(emotion_score) as avg_score, COUNT(*) as count
       FROM emotion_records
       WHERE session_id = $1 AND created_at >= NOW() - INTERVAL '1 day' * $2
       GROUP BY DATE(created_at)
       ORDER BY date`,
      [sessionId, days]
    );
    return result.rows.map((r: any) => ({
      date: r.date,
      avgScore: parseFloat(r.avg_score),
      count: parseInt(r.count),
    }));
  }

  async getStats(sessionId: string, days: number): Promise<EmotionStats> {
    const result = await query(
      `SELECT
         AVG(emotion_score) as avg_score,
         MIN(emotion_score) as min_score,
         MAX(emotion_score) as max_score,
         COUNT(*) as total_records,
         MODE() WITHIN GROUP (ORDER BY emotion_label) as dominant_emotion
       FROM emotion_records
       WHERE session_id = $1 AND created_at >= NOW() - INTERVAL '1 day' * $2`,
      [sessionId, days]
    );
    const row = result.rows[0];
    return {
      avgScore: row.avg_score ? parseFloat(row.avg_score) : 0,
      minScore: row.min_score ? parseFloat(row.min_score) : 0,
      maxScore: row.max_score ? parseFloat(row.max_score) : 0,
      totalRecords: parseInt(row.total_records) || 0,
      dominantEmotion: row.dominant_emotion || "neutral",
    };
  }
}
