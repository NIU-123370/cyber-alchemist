import { CyberpsychosisCheckResult, CyberpsychosisState, PSYCHOSIS_THRESHOLDS } from "../domain/entities/Cyberpsychosis";
import { ICyberpsychosisRepository } from "../domain/ports/ICyberpsychosisRepository";
import { IEmotionRepository } from "../domain/ports/IEmotionRepository";

export class CheckCyberpsychosisUseCase {
  constructor(
    private cyberpsychosisRepo: ICyberpsychosisRepository,
    private emotionRepo: IEmotionRepository
  ) {}

  async execute(sessionId: string): Promise<CyberpsychosisCheckResult> {
    const existing = await this.cyberpsychosisRepo.findBySession(sessionId);
    const today = new Date().toISOString().split("T")[0];

    // Skip if already checked today
    if (existing && existing.lastCheckDate) {
      const lastCheck = existing.lastCheckDate instanceof Date
        ? existing.lastCheckDate.toISOString().split("T")[0]
        : new Date(existing.lastCheckDate).toISOString().split("T")[0];
      if (lastCheck === today) {
        return {
          isPsychotic: existing.isActive,
          level: existing.psychosisLevel,
          shouldMutate: existing.psychosisLevel >= PSYCHOSIS_THRESHOLDS.MUTATE_LEVEL,
          consecutiveDays: existing.consecutiveNegativeDays,
        };
      }
    }

    // Get recent emotion records (last 7 days)
    const trends = await this.emotionRepo.getDailyTrend(sessionId, 7);

    // Count consecutive days with avg score < -0.5
    let consecutiveNegativeDays = 0;
    for (const trend of trends) {
      if (trend.avgScore < -0.5) {
        consecutiveNegativeDays++;
      } else {
        break;
      }
    }

    // Check for negative keywords in recent inputs
    const recentRecords = await this.emotionRepo.findBySessionWithAchievement(sessionId, 3);
    let negativeKeywordHits = 0;
    for (const record of recentRecords) {
      if (record.achievementName) {
        for (const keyword of PSYCHOSIS_THRESHOLDS.NEGATIVE_KEYWORDS) {
          if (record.achievementName.includes(keyword)) {
            negativeKeywordHits++;
            break;
          }
        }
      }
    }

    // Calculate new psychosis level
    let level = existing?.psychosisLevel || 0;

    // Consecutive negative days increase level
    if (consecutiveNegativeDays >= 3) {
      level += PSYCHOSIS_THRESHOLDS.DAILY_NEGATIVE_INCREMENT;
    }

    // Negative keywords increase level
    level += negativeKeywordHits * 5;

    // Natural decay if no negative input today
    if (consecutiveNegativeDays === 0 && negativeKeywordHits === 0) {
      level -= PSYCHOSIS_THRESHOLDS.DAILY_DECAY;
    }

    // Clamp to 0-100
    level = Math.max(0, Math.min(100, level));

    const isActive = level >= PSYCHOSIS_THRESHOLDS.ACTIVATE_LEVEL;
    const shouldMutate = level >= PSYCHOSIS_THRESHOLDS.MUTATE_LEVEL;

    // Upsert state
    await this.cyberpsychosisRepo.upsert({
      sessionId,
      psychosisLevel: level,
      consecutiveNegativeDays,
      totalNegativeInputs: (existing?.totalNegativeInputs || 0) + negativeKeywordHits,
      isActive,
      lastCheckDate: new Date(today),
      recoveryCount: existing?.recoveryCount || 0,
    });

    return {
      isPsychotic: isActive,
      level,
      shouldMutate,
      consecutiveDays: consecutiveNegativeDays,
    };
  }

  async applyRecovery(sessionId: string, emotionScore: number): Promise<number> {
    const existing = await this.cyberpsychosisRepo.findBySession(sessionId);
    if (!existing || !existing.isActive) return 0;

    if (emotionScore > 0.2) {
      const newLevel = Math.max(0, existing.psychosisLevel - PSYCHOSIS_THRESHOLDS.POSITIVE_RECOVERY);
      const isActive = newLevel >= PSYCHOSIS_THRESHOLDS.DEACTIVATE_LEVEL;

      await this.cyberpsychosisRepo.upsert({
        sessionId,
        psychosisLevel: newLevel,
        consecutiveNegativeDays: 0,
        totalNegativeInputs: existing.totalNegativeInputs,
        isActive,
        lastCheckDate: existing.lastCheckDate,
        recoveryCount: existing.recoveryCount + 1,
      });

      return PSYCHOSIS_THRESHOLDS.POSITIVE_RECOVERY;
    }

    return 0;
  }
}
