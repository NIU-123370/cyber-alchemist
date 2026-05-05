import { ISignalLeakRepository } from "@/domain/ports/ISignalLeakRepository";
import { IAchievementRepository } from "@/domain/ports/IAchievementRepository";
import { Achievement, Rarity } from "@/domain/entities/Achievement";
import { SIGNAL_LEAK_CONFIG } from "@/domain/entities/SignalLeak";

const LEAK_CHANCES: Record<Rarity, number> = {
  R: SIGNAL_LEAK_CONFIG.R_LEAK_CHANCE,
  SR: SIGNAL_LEAK_CONFIG.SR_LEAK_CHANCE,
  SSR: SIGNAL_LEAK_CONFIG.SSR_LEAK_CHANCE,
  UR: SIGNAL_LEAK_CONFIG.UR_LEAK_CHANCE,
};

export class CheckSignalLeakUseCase {
  constructor(
    private signalLeakRepo: ISignalLeakRepository,
    private achievementRepo: IAchievementRepository
  ) {}

  async execute(achievement: Achievement): Promise<{ leaked: boolean; leakId?: number }> {
    // Only R and SR achievements leak (SSR/UR are too precious to leak easily)
    const chance = LEAK_CHANCES[achievement.rarity];
    if (Math.random() > chance) {
      return { leaked: false };
    }

    // Find a random user to intercept this signal
    const pendingCount = await this.signalLeakRepo.countPendingByUser(achievement.sessionId);
    if (pendingCount >= SIGNAL_LEAK_CONFIG.MAX_LEAKS_PER_USER) {
      return { leaked: false };
    }

    // Find another user's undecoded leak to use as recipient (cross-pollination)
    const randomLeak = await this.signalLeakRepo.findRandomUnintercepted(achievement.sessionId);

    // Calculate leak score based on keyword uniqueness
    const leakScore = this.calculateLeakScore(achievement);

    // Create the signal leak
    const leak = await this.signalLeakRepo.create({
      achievementId: achievement.id,
      sourceSessionId: achievement.sessionId,
      interceptedBy: randomLeak?.interceptedBy || null,
      leakScore,
      decoded: false,
      decodedAt: null,
    });

    return { leaked: true, leakId: leak.id };
  }

  private calculateLeakScore(achievement: Achievement): number {
    // Higher score for more unique keyword combinations
    const keywordCount = achievement.keywords.length;
    const baseScore = Math.min(keywordCount / 5, 1);
    const rarityBonus = { R: 0, SR: 0.1, SSR: 0.3, UR: 0.5 }[achievement.rarity];
    return Math.min(baseScore + rarityBonus, 1);
  }
}
