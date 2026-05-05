import { DailyNews } from "../domain/entities/News";
import { INewsRepository } from "../domain/ports/INewsRepository";
import { IAchievementRepository } from "../domain/ports/IAchievementRepository";
import { ISessionRepository } from "../domain/ports/ISessionRepository";
import { IAIService } from "../domain/ports/IAIService";

export class GenerateNewsUseCase {
  constructor(
    private newsRepo: INewsRepository,
    private achievementRepo: IAchievementRepository,
    private sessionRepo: ISessionRepository,
    private aiService: IAIService
  ) {}

  async execute(): Promise<DailyNews> {
    const today = new Date();
    const existing = await this.newsRepo.findByDate(today);
    if (existing) return existing;

    const stats = await this.gatherStats();

    const aiResult = await this.aiService.generateDailyNews(stats);

    let featuredSessionId: string | null = null;
    let featuredAchievementId: number | null = null;
    if (stats.urForges.length > 0) {
      featuredSessionId = stats.urForges[0].sessionId;
    }

    const news = await this.newsRepo.save({
      newsDate: today,
      headline: aiResult.headline,
      body: aiResult.body,
      featuredSessionId,
      featuredAchievementId,
      buffType: aiResult.buffType,
      buffTarget: aiResult.buffTarget,
      buffMultiplier: aiResult.buffMultiplier,
      buffDescription: aiResult.buffDescription,
    });

    return news;
  }

  private async gatherStats() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const recentAchievements = await this.achievementRepo.findRecent(yesterday, 1000);

    const urForges: { name: string; sessionId: string; nickname: string }[] = [];
    const ssrForges: { name: string; sessionId: string; nickname: string }[] = [];
    const virusEvents: { name: string; sessionId: string }[] = [];
    const categoryCount: Record<string, number> = {};

    for (const a of recentAchievements) {
      if (a.rarity === "UR") {
        const session = await this.sessionRepo.findById(a.sessionId);
        urForges.push({ name: a.name, sessionId: a.sessionId, nickname: session?.nickname || "匿名行者" });
      }
      if (a.rarity === "SSR") {
        const session = await this.sessionRepo.findById(a.sessionId);
        ssrForges.push({ name: a.name, sessionId: a.sessionId, nickname: session?.nickname || "匿名行者" });
      }
      if (a.isVirus) {
        virusEvents.push({ name: a.name, sessionId: a.sessionId });
      }
      categoryCount[a.category] = (categoryCount[a.category] || 0) + 1;
    }

    const topCategories = Object.entries(categoryCount)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    return {
      totalForges: recentAchievements.length,
      urForges,
      ssrForges,
      topCategories,
      activeChallenges: [] as string[],
      virusEvents,
    };
  }
}
