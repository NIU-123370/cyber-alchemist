import { Rarity, upgradeRarity } from "../domain/entities/Achievement";
import { EVOLUTION_CONFIG } from "../domain/entities/Cyberware";
import { ICyberwareRepository } from "../domain/ports/ICyberwareRepository";
import { IAchievementRepository } from "../domain/ports/IAchievementRepository";
import { ILeaderboardRepository } from "../domain/ports/ILeaderboardRepository";

export interface EvolutionCheckResult {
  streakUpdated: boolean;
  consecutiveDays: number;
  evolved: boolean;
  evolvedAchievementId?: number;
  newRarity?: Rarity;
}

export class CheckEvolutionUseCase {
  constructor(
    private cyberwareRepo: ICyberwareRepository,
    private achievementRepo: IAchievementRepository,
    private leaderboardRepo: ILeaderboardRepository
  ) {}

  async execute(sessionId: string, category: string, forgeDate: Date): Promise<EvolutionCheckResult> {
    const streak = await this.cyberwareRepo.updateStreak(sessionId, category, forgeDate);

    if (streak.consecutiveDays >= EVOLUTION_CONFIG.CONSECUTIVE_DAYS_REQUIRED && !streak.evolved) {
      const achievements = await this.achievementRepo.findByCategory(sessionId, category);
      const evolvable = achievements
        .filter(a => !a.consumedAt && !a.isVirus)
        .sort((a, b) => {
          const rarityOrder: Record<string, number> = { R: 0, SR: 1, SSR: 2, UR: 3 };
          return (rarityOrder[a.rarity] || 0) - (rarityOrder[b.rarity] || 0);
        });

      if (evolvable.length > 0) {
        const target = evolvable[0];
        const newRarity = upgradeRarity(target.rarity);

        if (newRarity) {
          await this.achievementRepo.updateRarity(target.id, newRarity, target.evolutionLevel + 1);
          await this.cyberwareRepo.markEvolved(sessionId, category);
          await this.leaderboardRepo.refresh(sessionId);

          return {
            streakUpdated: true,
            consecutiveDays: streak.consecutiveDays,
            evolved: true,
            evolvedAchievementId: target.id,
            newRarity,
          };
        }
      }
    }

    return {
      streakUpdated: true,
      consecutiveDays: streak.consecutiveDays,
      evolved: false,
    };
  }
}
