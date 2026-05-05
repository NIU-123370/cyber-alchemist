import { MarketTrend, MarketPrice } from "../entities/MarketTrend";

export interface IMarketRepository {
  getTrends(date: Date): Promise<MarketTrend[]>;
  getWeekAvg(category: string): Promise<number>;
  saveTrend(trend: Omit<MarketTrend, "id">): Promise<void>;
  getYesterdayMultiplier(category: string): Promise<number>;
  calculateCurrentPrices(): Promise<MarketPrice[]>;
}
