import { Achievement } from "../domain/entities/Achievement";
import { BadgeIndex } from "../domain/value-objects/BadgeIndex";
import { IAchievementRepository } from "../domain/ports/IAchievementRepository";
import { ISessionRepository } from "../domain/ports/ISessionRepository";
import { IDailyCheckinRepository } from "../domain/ports/IDailyCheckinRepository";
import { IAIService } from "../domain/ports/IAIService";

export interface GenerateDailyRequest {
  sessionId: string;
}

export interface GenerateDailyResponse {
  date: string;
  claimed: boolean;
  achievements: Achievement[];
}

export class GenerateDailyUseCase {
  constructor(
    private sessionRepo: ISessionRepository,
    private achievementRepo: IAchievementRepository,
    private dailyCheckinRepo: IDailyCheckinRepository,
    private aiService: IAIService
  ) {}

  async execute(request: GenerateDailyRequest): Promise<GenerateDailyResponse> {
    const { sessionId } = request;
    const today = new Date().toISOString().split("T")[0];

    // Ensure session exists
    let session = await this.sessionRepo.findById(sessionId);
    if (!session) {
      await this.sessionRepo.create({ id: sessionId, nickname: "匿名行者" });
    }

    // Check if already generated today
    const existing = await this.dailyCheckinRepo.findByDate(sessionId, today);

    if (existing) {
      // Fetch existing achievements
      const achievements: Achievement[] = [];
      for (const id of existing.achievementIds) {
        const a = await this.achievementRepo.findById(id);
        if (a) achievements.push(a);
      }
      return {
        date: today,
        claimed: existing.claimed,
        achievements,
      };
    }

    // Generate new daily achievements
    const dailyAchievements = this.aiService.generateDailyAchievements();

    // Save each as an achievement
    const achievementIds: number[] = [];
    for (const a of dailyAchievements) {
      const badgeIndex = BadgeIndex.random();
      const saved = await this.achievementRepo.save({
        sessionId,
        inputText: "每日签到",
        rarity: a.rarity,
        name: a.name,
        comment: a.comment,
        keywords: a.keywords,
        category: a.category,
        badgeIndex: badgeIndex.toNumber(),
        evolutionLevel: 0,
        baseAchievementId: null,
        mutated: false,
        consumedAt: null,
        isVirus: false,
        curseEffect: null,
      });
      achievementIds.push(saved.id);
    }

    // Record daily checkin
    await this.dailyCheckinRepo.save({
      sessionId,
      checkinDate: today,
      achievementIds,
      claimed: false,
    });

    // Fetch the saved achievements
    const achievements: Achievement[] = [];
    for (const id of achievementIds) {
      const a = await this.achievementRepo.findById(id);
      if (a) achievements.push(a);
    }

    return {
      date: today,
      claimed: false,
      achievements,
    };
  }
}
