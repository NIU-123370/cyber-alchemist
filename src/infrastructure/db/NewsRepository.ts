import { DailyNews } from "../../domain/entities/News";
import { INewsRepository } from "../../domain/ports/INewsRepository";
import { query } from "@/lib/db";

export class NewsRepository implements INewsRepository {
  async findByDate(date: Date): Promise<DailyNews | null> {
    const dateStr = date.toISOString().split("T")[0];
    const result = await query(
      "SELECT * FROM daily_news WHERE news_date = $1",
      [dateStr]
    );
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async findLatest(): Promise<DailyNews | null> {
    const result = await query(
      "SELECT * FROM daily_news ORDER BY news_date DESC LIMIT 1"
    );
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async save(news: Omit<DailyNews, "id" | "createdAt">): Promise<DailyNews> {
    const dateStr = news.newsDate.toISOString().split("T")[0];
    const result = await query(
      `INSERT INTO daily_news (news_date, headline, body, featured_session_id, featured_achievement_id, buff_type, buff_target, buff_multiplier, buff_description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (news_date) DO UPDATE SET
         headline = $2, body = $3, featured_session_id = $4, featured_achievement_id = $5,
         buff_type = $6, buff_target = $7, buff_multiplier = $8, buff_description = $9
       RETURNING *`,
      [
        dateStr,
        news.headline,
        news.body,
        news.featuredSessionId,
        news.featuredAchievementId,
        news.buffType,
        news.buffTarget,
        news.buffMultiplier,
        news.buffDescription,
      ]
    );
    return this.toEntity(result.rows[0]);
  }

  async getRecentNews(limit: number): Promise<DailyNews[]> {
    const result = await query(
      "SELECT * FROM daily_news ORDER BY news_date DESC LIMIT $1",
      [limit]
    );
    return result.rows.map((r: any) => this.toEntity(r));
  }

  private toEntity(row: any): DailyNews {
    return {
      id: row.id,
      newsDate: new Date(row.news_date),
      headline: row.headline,
      body: row.body,
      featuredSessionId: row.featured_session_id,
      featuredAchievementId: row.featured_achievement_id,
      buffType: row.buff_type,
      buffTarget: row.buff_target,
      buffMultiplier: parseFloat(row.buff_multiplier) || 1.0,
      buffDescription: row.buff_description,
      createdAt: new Date(row.created_at),
    };
  }
}
