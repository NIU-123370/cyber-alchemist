import { CureResult, CURSE_CONFIG } from "../domain/entities/Curse";
import { ICurseRepository } from "../domain/ports/ICurseRepository";
import { IFollowRepository } from "../domain/ports/IFollowRepository";
import { IEmotionRepository } from "../domain/ports/IEmotionRepository";

export class CureCurseUseCase {
  constructor(
    private curseRepo: ICurseRepository,
    private followRepo: IFollowRepository,
    private emotionRepo: IEmotionRepository
  ) {}

  async executeByFriend(requesterId: string, friendSessionId: string): Promise<CureResult> {
    const status = await this.followRepo.getStatus(friendSessionId, requesterId);
    if (!status.following) {
      throw new Error("对方没有关注你，无法为你杀毒");
    }

    const virus = await this.curseRepo.findActiveVirus(requesterId);
    if (!virus) {
      throw new Error("没有活跃的病毒需要清除");
    }

    await this.curseRepo.cureVirus(virus.id, friendSessionId);
    await this.curseRepo.clearCurse(requesterId);

    return {
      success: true,
      method: "friend",
      curedBy: friendSessionId,
    };
  }

  async executeByEmotionPoints(sessionId: string): Promise<CureResult> {
    const virus = await this.curseRepo.findActiveVirus(sessionId);
    if (!virus) {
      throw new Error("没有活跃的病毒需要清除");
    }

    const stats = await this.emotionRepo.getDailyTrend(sessionId, 7);
    const totalPoints = stats.reduce((sum, s) => sum + Math.max(0, s.avgScore * 100), 0);

    if (totalPoints < CURSE_CONFIG.CURE_EMOTION_POINTS_COST) {
      throw new Error(`情绪积分不足，需要 ${CURSE_CONFIG.CURE_EMOTION_POINTS_COST}（当前 ${Math.floor(totalPoints)}）`);
    }

    await this.curseRepo.cureVirus(virus.id, sessionId);
    await this.curseRepo.clearCurse(sessionId);

    return {
      success: true,
      method: "emotion_points",
    };
  }
}
