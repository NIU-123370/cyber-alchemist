import { IMarketRepository } from "@/domain/ports/IMarketRepository";
import { MarketTrend, MarketPrice, MARKET_CONFIG } from "@/domain/entities/MarketTrend";
import { query } from "@/lib/db";

export class MarketRepository implements IMarketRepository {
  async getTrends(date: Date): Promise<MarketTrend[]> {
    const dateStr = date.toISOString().split("T")[0];
    const result = await query("SELECT * FROM market_trends WHERE trend_date = $1", [dateStr]);
    return result.rows.map((r: any) => this.toEntity(r));
  }

  async getWeekAvg(category: string): Promise<number> {
    const result = await query(
      `SELECT AVG(achievement_count) as avg FROM market_trends
       WHERE category = $1 AND trend_date >= CURRENT_DATE - INTERVAL '7 days'`,
      [category]
    );
    return parseFloat(result.rows[0]?.avg) || 0;
  }

  async saveTrend(trend: Omit<MarketTrend, "id">): Promise<void> {
    const dateStr = trend.trendDate.toISOString().split("T")[0];
    await query(
      `INSERT INTO market_trends (trend_date, category, achievement_count, avg_rarity_weight, price_multiplier)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (trend_date, category) DO UPDATE
       SET achievement_count = $3, avg_rarity_weight = $4, price_multiplier = $5`,
      [dateStr, trend.category, trend.achievementCount, trend.avgRarityWeight, trend.priceMultiplier]
    );
  }

  async getYesterdayMultiplier(category: string): Promise<number> {
    const result = await query(
      `SELECT price_multiplier FROM market_trends
       WHERE category = $1 AND trend_date = CURRENT_DATE - INTERVAL '1 day'`,
      [category]
    );
    return parseFloat(result.rows[0]?.price_multiplier) || 1.0;
  }

  async calculateCurrentPrices(): Promise<MarketPrice[]> {
    // Get today's stats per category
    const todayStats = await query(`
      SELECT category, COUNT(*) as count,
             AVG(CASE rarity
               WHEN 'R' THEN 1 WHEN 'SR' THEN 5
               WHEN 'SSR' THEN 20 WHEN 'UR' THEN 100
             END) as avg_weight
      FROM achievements
      WHERE created_at >= CURRENT_DATE AND is_virus = false
      GROUP BY category
    `);

    // Get week averages
    const weekAvgs = await query(`
      SELECT category, AVG(achievement_count) as week_avg
      FROM market_trends
      WHERE trend_date >= CURRENT_DATE - INTERVAL '7 days'
      GROUP BY category
    `);

    const weekAvgMap: Record<string, number> = {};
    weekAvgs.rows.forEach((r: any) => {
      weekAvgMap[r.category] = parseFloat(r.week_avg) || 0;
    });

    const prices: MarketPrice[] = [];
    const allCategories = Object.keys(MARKET_CONFIG.BASE_PRICES);

    for (const category of allCategories) {
      const todayRow = todayStats.rows.find((r: any) => r.category === category);
      const count = todayRow ? parseInt(todayRow.count) : 0;
      const weekAvg = weekAvgMap[category] || 1;
      const basePrice = MARKET_CONFIG.BASE_PRICES[category] || 10;

      // Calculate price: if category is flooded (count >> weekAvg), price drops
      // if category is scarce (count << weekAvg), price rises
      let priceMultiplier = 1.0;
      if (weekAvg > 0) {
        const ratio = count / weekAvg;
        if (ratio > 1.5) {
          // Flooded
          priceMultiplier = Math.max(MARKET_CONFIG.FLOOD_PENALTY_MULTIPLIER, 1 / ratio);
        } else if (ratio < 0.5 && count > 0) {
          // Scarce
          priceMultiplier = Math.min(MARKET_CONFIG.SCARCITY_BONUS_MULTIPLIER, 1 / Math.max(ratio, 0.1));
        }
      }

      const currentPrice = Math.round(basePrice * priceMultiplier * 10) / 10;
      const yesterdayMultiplier = await this.getYesterdayMultiplier(category);
      const priceChange = yesterdayMultiplier > 0
        ? ((priceMultiplier - yesterdayMultiplier) / yesterdayMultiplier) * 100
        : 0;

      // Save today's trend
      await this.saveTrend({
        trendDate: new Date(),
        category,
        achievementCount: count,
        avgRarityWeight: todayRow ? parseFloat(todayRow.avg_weight) : 1,
        priceMultiplier,
      });

      prices.push({
        category,
        currentPrice,
        priceChange: Math.round(priceChange * 10) / 10,
        achievementCount: count,
        weekAvg: Math.round(weekAvg * 10) / 10,
        trend: priceChange > MARKET_CONFIG.PRICE_CHANGE_THRESHOLD * 100 ? "up"
          : priceChange < -MARKET_CONFIG.PRICE_CHANGE_THRESHOLD * 100 ? "down"
          : "stable",
      });
    }

    return prices.sort((a, b) => b.currentPrice - a.currentPrice);
  }

  private toEntity(row: any): MarketTrend {
    return {
      id: row.id,
      trendDate: new Date(row.trend_date),
      category: row.category,
      achievementCount: row.achievement_count,
      avgRarityWeight: parseFloat(row.avg_rarity_weight),
      priceMultiplier: parseFloat(row.price_multiplier),
    };
  }
}
