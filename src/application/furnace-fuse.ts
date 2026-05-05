import { Rarity } from "../domain/entities/Achievement";
import { FurnaceRequest, FurnaceResult, FURNACE_CONFIG } from "../domain/entities/Furnace";
import { BadgeIndex } from "../domain/value-objects/BadgeIndex";
import { IAchievementRepository } from "../domain/ports/IAchievementRepository";
import { ISessionRepository } from "../domain/ports/ISessionRepository";
import { IAIService } from "../domain/ports/IAIService";
import { ILeaderboardRepository } from "../domain/ports/ILeaderboardRepository";

export class FurnaceFuseUseCase {
  constructor(
    private achievementRepo: IAchievementRepository,
    private sessionRepo: ISessionRepository,
    private aiService: IAIService,
    private leaderboardRepo: ILeaderboardRepository
  ) {}

  async execute(request: FurnaceRequest): Promise<FurnaceResult> {
    const { sessionId, achievementIds } = request;

    // Validate count
    if (achievementIds.length < FURNACE_CONFIG.MIN_INPUTS ||
        achievementIds.length > FURNACE_CONFIG.MAX_INPUTS) {
      throw new Error(`需要${FURNACE_CONFIG.MIN_INPUTS}-${FURNACE_CONFIG.MAX_INPUTS}个R级成就`);
    }

    // Check cooldown
    const lastFurnace = await this.sessionRepo.getLastFurnaceTime(sessionId);
    if (lastFurnace) {
      const hoursSince = (Date.now() - lastFurnace.getTime()) / (1000 * 60 * 60);
      if (hoursSince < FURNACE_CONFIG.COOLDOWN_HOURS) {
        const remaining = Math.ceil(FURNACE_CONFIG.COOLDOWN_HOURS - hoursSince);
        throw new Error(`熔炉冷却中，还需${remaining}小时`);
      }
    }

    // Fetch and validate achievements
    const achievements = await Promise.all(
      achievementIds.map(id => this.achievementRepo.findById(id))
    );
    for (const a of achievements) {
      if (!a) throw new Error("成就不存在");
      if (a.sessionId !== sessionId) throw new Error("无权操作此成就");
      if (a.rarity !== "R") throw new Error("只有R级成就可以投入熔炉");
      if (a.consumedAt) throw new Error("该成就已被消耗");
    }

    // Extract keywords for fusion
    const validAchievements = achievements.filter((a): a is NonNullable<typeof a> => a !== null);
    const inputs = validAchievements.map(a => ({
      name: a.name,
      keywords: a.keywords,
      category: a.category,
    }));

    // Call AI fusion
    const aiResult = await this.aiService.fuseAchievements(inputs);

    // Determine output rarity (weighted random)
    const roll = Math.random();
    const outputRarity: Rarity = roll < FURNACE_CONFIG.OUTPUT_WEIGHTS.SSR ? "SSR" : "SR";

    // Save new achievement
    const badgeIndex = BadgeIndex.random();
    const newAchievement = await this.achievementRepo.save({
      sessionId,
      inputText: `熔炉融合: ${inputs.map(i => i.name).join(" + ")}`,
      rarity: outputRarity,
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

    // Mark consumed
    await this.achievementRepo.markConsumed(achievementIds);

    // Update cooldown
    await this.sessionRepo.updateLastFurnaceTime(sessionId);

    // Refresh leaderboard
    await this.leaderboardRepo.refresh(sessionId);

    return {
      achievement: {
        id: newAchievement.id,
        rarity: newAchievement.rarity,
        name: newAchievement.name,
        comment: newAchievement.comment,
        systemComment: aiResult.systemComment,
        keywords: newAchievement.keywords,
        category: newAchievement.category,
        badgeIndex: newAchievement.badgeIndex,
      },
      consumedIds: achievementIds,
    };
  }
}
