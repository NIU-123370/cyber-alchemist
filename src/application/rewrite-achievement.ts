import { IAchievementRepository } from "@/domain/ports/IAchievementRepository";
import { IAIService } from "@/domain/ports/IAIService";
import { ILeaderboardRepository } from "@/domain/ports/ILeaderboardRepository";
import { BadgeIndex } from "@/domain/value-objects/BadgeIndex";
import { MARKET_CONFIG } from "@/domain/entities/MarketTrend";
import { Achievement } from "@/domain/entities/Achievement";

export class RewriteAchievementUseCase {
  constructor(
    private achievementRepo: IAchievementRepository,
    private aiService: IAIService,
    private leaderboardRepo: ILeaderboardRepository
  ) {}

  async execute(sessionId: string, achievementId: number): Promise<{
    success: boolean;
    newAchievement?: Achievement;
    fee: number;
    message: string;
  }> {
    // Find the original achievement
    const original = await this.achievementRepo.findById(achievementId);
    if (!original) {
      return { success: false, fee: 0, message: "成就不存在" };
    }
    if (original.sessionId !== sessionId) {
      return { success: false, fee: 0, message: "无权改写此成就" };
    }
    if (original.isVirus) {
      return { success: false, fee: 0, message: "病毒成就无法改写" };
    }

    // Only R and SR achievements can be rewritten
    if (original.rarity === "SSR" || original.rarity === "UR") {
      return { success: false, fee: 0, message: "SSR及以上成就无法改写" };
    }

    const fee = MARKET_CONFIG.REWRITE_FEE;

    // Use AI to generate the opposite achievement
    const prompt = `将以下成就改写为含义完全相反的版本，保持相同的稀有度等级(${original.rarity})。

原始成就：
- 名称：${original.name}
- 描述：${original.comment}
- 分类：${original.category}
- 关键词：${original.keywords.join(", ")}

要求：
1. 名称格式保持【系列号】名称
2. 含义完全相反（如"加班"→"准时下班"，"社恐"→"社牛"）
3. 保持幽默的赛博朋克风格
4. 返回JSON格式：{"name": "...", "comment": "...", "keywords": [...], "category": "..."}`;

    try {
      const aiResult = await this.aiService.forgeAchievement(prompt);

      // Create the rewritten achievement
      const badgeIndex = BadgeIndex.random();
      const newAchievement = await this.achievementRepo.save({
        sessionId,
        inputText: `[改写自] ${original.inputText}`,
        rarity: original.rarity,
        name: aiResult.name,
        comment: aiResult.comment,
        keywords: aiResult.keywords,
        category: aiResult.category,
        badgeIndex: badgeIndex.toNumber(),
        evolutionLevel: 0,
        baseAchievementId: null,
        mutated: false,
        consumedAt: null,
        isVirus: false,
        curseEffect: null,
      });

      // Refresh leaderboard
      await this.leaderboardRepo.refresh(sessionId);

      return {
        success: true,
        newAchievement,
        fee,
        message: `成就已改写！消耗 ${fee} 情绪点数`,
      };
    } catch (err: any) {
      return { success: false, fee: 0, message: `改写失败: ${err.message}` };
    }
  }
}
