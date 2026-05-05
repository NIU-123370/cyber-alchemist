import { DailyNews } from "../entities/News";

export interface INewsRepository {
  findByDate(date: Date): Promise<DailyNews | null>;
  findLatest(): Promise<DailyNews | null>;
  save(news: Omit<DailyNews, "id" | "createdAt">): Promise<DailyNews>;
  getRecentNews(limit: number): Promise<DailyNews[]>;
}
