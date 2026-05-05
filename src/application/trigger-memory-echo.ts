import { MemoryEcho, MEMORY_ECHO_CONFIG } from "../domain/entities/MemoryEcho";
import { IMemoryEchoRepository } from "../domain/ports/IMemoryEchoRepository";
import { IAchievementRepository } from "../domain/ports/IAchievementRepository";
import { ISessionRepository } from "../domain/ports/ISessionRepository";
import { IAIService } from "../domain/ports/IAIService";

export interface TriggerEchoResult {
  echo: MemoryEcho;
  isNew: boolean;
  choices?: { choiceA: string; choiceB: string };
}

export class TriggerMemoryEchoUseCase {
  constructor(
    private memoryEchoRepo: IMemoryEchoRepository,
    private achievementRepo: IAchievementRepository,
    private sessionRepo: ISessionRepository,
    private aiService: IAIService
  ) {}

  async execute(sessionId: string, category: string): Promise<TriggerEchoResult> {
    const existing = await this.memoryEchoRepo.findBySessionAndCategory(sessionId, category);
    if (existing) {
      return { echo: existing, isNew: false };
    }

    const counts = await this.memoryEchoRepo.countByCategory(sessionId);
    const count = counts[category] || 0;

    if (count < MEMORY_ECHO_CONFIG.ACHIEVEMENTS_REQUIRED) {
      throw new Error(`需要 ${MEMORY_ECHO_CONFIG.ACHIEVEMENTS_REQUIRED} 个${category}成就才能解锁记忆回响（当前 ${count} 个）`);
    }

    const achievements = await this.achievementRepo.findByCategory(sessionId, category);
    const top10 = achievements.slice(0, 10);

    const aiResult = await this.aiService.generateMemoryEcho(
      category,
      top10.map(a => ({ name: a.name, comment: a.comment, rarity: a.rarity }))
    );

    const echo = await this.memoryEchoRepo.save({
      sessionId,
      category,
      storyText: aiResult.storyText,
      choiceMade: null,
      rewardTitle: null,
      rewardBackground: null,
    });

    return {
      echo,
      isNew: true,
      choices: { choiceA: aiResult.choiceA, choiceB: aiResult.choiceB },
    };
  }

  async makeChoice(sessionId: string, echoId: number, choiceId: string): Promise<{
    rewardTitle: string;
    rewardBackground: string;
  }> {
    const echoes = await this.memoryEchoRepo.findBySession(sessionId);
    const echo = echoes.find(e => e.id === echoId);

    if (!echo) throw new Error("记忆回响不存在");
    if (echo.sessionId !== sessionId) throw new Error("无权操作此记忆回响");
    if (echo.choiceMade) throw new Error("已经做出选择，无法更改");

    const choiceConfig = MEMORY_ECHO_CONFIG.CHOICES[choiceId];
    if (!choiceConfig) throw new Error("无效的选择");

    await this.memoryEchoRepo.updateChoice(
      echoId,
      choiceId,
      choiceConfig.rewardTitle,
      choiceConfig.rewardBackground
    );

    await this.sessionRepo.updateCustomization(
      sessionId,
      choiceConfig.rewardTitle,
      choiceConfig.rewardBackground
    );

    return {
      rewardTitle: choiceConfig.rewardTitle,
      rewardBackground: choiceConfig.rewardBackground,
    };
  }
}
