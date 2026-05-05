import { Achievement, AchievementResult, Rarity, RARITY_ORDER, upgradeRarity } from "../domain/entities/Achievement";
import { OVERCLOCK_CONFIG, OVERCLOCK_WEIGHTS } from "../domain/entities/Curse";
import { BadgeIndex } from "../domain/value-objects/BadgeIndex";
import { EmotionScore } from "../domain/value-objects/EmotionScore";
import { IAchievementRepository } from "../domain/ports/IAchievementRepository";
import { ISessionRepository } from "../domain/ports/ISessionRepository";
import { IAIService } from "../domain/ports/IAIService";
import { ICollectionRepository } from "../domain/ports/ICollectionRepository";
import { IEmotionRepository } from "../domain/ports/IEmotionRepository";
import { IChallengeRepository } from "../domain/ports/IChallengeRepository";
import { ILeaderboardRepository } from "../domain/ports/ILeaderboardRepository";
import { IHiddenAchievementRepository } from "../domain/ports/IHiddenAchievementRepository";
import { IActivityFeedRepository } from "../domain/ports/IActivityFeedRepository";
import { ICyberpsychosisRepository } from "../domain/ports/ICyberpsychosisRepository";
import { ICurseRepository } from "../domain/ports/ICurseRepository";
import { ISignalLeakRepository } from "../domain/ports/ISignalLeakRepository";
import { IQuantumChannelRepository } from "../domain/ports/IQuantumChannelRepository";
import { CheckCyberpsychosisUseCase } from "./check-cyberpsychosis";
import { CheckDarknetUseCase } from "./check-darknet";
import { CheckSignalLeakUseCase } from "./check-signal-leak";
import { CheckQuantumEntanglementUseCase } from "./check-quantum-entanglement";

export interface ForgeRequest {
  sessionId: string;
  text: string;
  modelId?: string;
  overclock?: boolean;
}

export interface ForgeResponse {
  id: number;
  rarity: Rarity;
  name: string;
  comment: string;
  systemComment?: string;
  keywords: string[];
  category: string;
  badgeIndex: number;
  createdAt: string;
  bonusApplied: boolean;
  hiddenTriggered?: boolean;
  evolved?: boolean;
  evolutionLevel?: number;
  psychosisActive?: boolean;
  psychosisLevel?: number;
  mutated?: boolean;
  darknetBoosted?: boolean;
  isDarknetHours?: boolean;
  collectionsUnlocked: { id: number; name: string; icon: string; rewardRarity: string }[];
  overclocked?: boolean;
  virusProduced?: boolean;
  curseApplied?: string;
  curseRemaining?: number;
  streakDays?: number;
  signalLeaked?: boolean;
  quantumEntangled?: boolean;
  quantumChannelId?: number;
}

export class ForgeAchievementUseCase {
  constructor(
    private achievementRepo: IAchievementRepository,
    private sessionRepo: ISessionRepository,
    private aiService: IAIService,
    private collectionRepo: ICollectionRepository,
    private emotionRepo: IEmotionRepository,
    private challengeRepo: IChallengeRepository,
    private leaderboardRepo: ILeaderboardRepository,
    private hiddenAchievementRepo: IHiddenAchievementRepository,
    private activityFeedRepo: IActivityFeedRepository,
    private cyberpsychosisRepo: ICyberpsychosisRepository,
    private curseRepo: ICurseRepository,
    private signalLeakRepo?: ISignalLeakRepository,
    private quantumChannelRepo?: IQuantumChannelRepository
  ) {}

  async execute(request: ForgeRequest): Promise<ForgeResponse> {
    const { sessionId, text, modelId, overclock } = request;

    // Validate input
    if (!text || text.length > 200) {
      throw new Error("输入内容过长，请控制在200字以内");
    }

    // Ensure session exists
    let session = await this.sessionRepo.findById(sessionId);
    if (!session) {
      await this.sessionRepo.create({ id: sessionId, nickname: "匿名行者" });
    }

    // Check for hidden achievements
    const hidden = await this.checkHiddenAchievement(text);
    if (hidden) {
      return this.handleHiddenAchievement(sessionId, text, hidden);
    }

    // Check curse state - if cursed, force R rarity
    const curseState = await this.curseRepo.getCurseState(sessionId);
    const isCursed = curseState.curseRemainingForges > 0;

    // Call AI
    const aiResult = await this.aiService.forgeAchievement(text, modelId);

    // Handle overclock mode
    let overclocked = false;
    let virusProduced = false;
    let curseApplied: string | undefined;
    let curseRemaining: number | undefined;

    if (overclock) {
      overclocked = true;
      const failureRoll = Math.random();
      if (failureRoll < OVERCLOCK_CONFIG.FAILURE_CHANCE) {
        // Overclock failed
        const virusRoll = Math.random();
        if (virusRoll < OVERCLOCK_CONFIG.VIRUS_CHANCE) {
          // Virus produced!
          virusProduced = true;
          aiResult.rarity = "R";
          aiResult.name = `【${OVERCLOCK_CONFIG.CURSE_KEYWORD}】${aiResult.name}`;
          aiResult.systemComment = "超频失败。检测到恶意代码注入。你的成就数据流已被污染。建议立即执行杀毒协议。";

          // Save virus achievement
          const badgeIndex = BadgeIndex.random();
          const virusAchievement = await this.achievementRepo.save({
            sessionId,
            inputText: text,
            rarity: "R",
            name: aiResult.name,
            comment: "这是一个被赛博病毒感染的成就。它占据了你的成就栏，并施加了诅咒。",
            keywords: ["病毒", "诅咒"],
            category: "病毒系列",
            badgeIndex: badgeIndex.toNumber(),
            evolutionLevel: 0,
            baseAchievementId: null,
            mutated: true,
            consumedAt: null,
            isVirus: true,
            curseEffect: "next_3_forces_r",
          });

          // Apply curse
          await this.curseRepo.applyCurse(sessionId, "next_3_forces_r", OVERCLOCK_CONFIG.CURSE_DURATION);
          await this.curseRepo.saveVirus({
            achievementId: virusAchievement.id,
            sessionId,
            curseText: "超频失败导致赛博病毒感染",
            curseDuration: OVERCLOCK_CONFIG.CURSE_DURATION,
            cured: false,
            curedBySessionId: null,
            curedAt: null,
          });

          curseApplied = "接下来3次炼化强制为R级";
          curseRemaining = OVERCLOCK_CONFIG.CURSE_DURATION;

          // Save emotion record
          const emotion = new EmotionScore(-0.5, "anxious");
          await this.emotionRepo.save({
            sessionId,
            achievementId: virusAchievement.id,
            emotionScore: emotion.getScore(),
            emotionLabel: emotion.getLabel(),
          });
          await this.activityFeedRepo.addEntry(sessionId, virusAchievement.id);
          await this.leaderboardRepo.refresh(sessionId);

          return {
            id: virusAchievement.id,
            rarity: "R",
            name: aiResult.name,
            comment: virusAchievement.comment,
            systemComment: aiResult.systemComment,
            keywords: virusAchievement.keywords,
            category: virusAchievement.category,
            badgeIndex: virusAchievement.badgeIndex,
            createdAt: virusAchievement.createdAt.toISOString(),
            bonusApplied: false,
            overclocked: true,
            virusProduced: true,
            curseApplied,
            curseRemaining,
            collectionsUnlocked: [],
          };
        } else {
          // Failed but no virus - just force R
          aiResult.rarity = "R";
          aiResult.systemComment = "超频失败。数据流不稳定，产物降级为R。再试试吧，碳基生物。";
        }
      } else {
        // Overclock succeeded - use boosted weights for rarity
        aiResult.rarity = this.rollOverclockRarity();
      }
    }

    // If cursed, force R rarity (unless already virus)
    if (isCursed && !virusProduced) {
      aiResult.rarity = "R";
      await this.curseRepo.decrementCurse(sessionId);
      curseRemaining = curseState.curseRemainingForges - 1;
      if (!aiResult.systemComment) {
        aiResult.systemComment = `诅咒生效中。你的炼化结果被强制降级为R级。剩余 ${curseRemaining} 次。`;
      }
    }

    // Check cyberpsychosis state
    const cyberpsychosisUseCase = new CheckCyberpsychosisUseCase(this.cyberpsychosisRepo, this.emotionRepo);
    const psychosisResult = await cyberpsychosisUseCase.execute(sessionId);
    let mutated = false;

    if (psychosisResult.isPsychotic && psychosisResult.shouldMutate) {
      aiResult.name = `【警告】${aiResult.name}`;
      aiResult.systemComment = "警告：检测到数据坍塌。你的精神状态正在污染成就数据流。建议立即执行恢复协议。";
      mutated = true;
    }

    // Apply recovery if positive input during psychosis
    if (psychosisResult.isPsychotic) {
      await cyberpsychosisUseCase.applyRecovery(sessionId, aiResult.emotionScore);
    }

    // Check for evolution
    const evolutionResult = await this.checkEvolution(sessionId, aiResult, text);
    if (evolutionResult) {
      return { ...evolutionResult, overclocked, virusProduced, curseApplied, curseRemaining };
    }

    // Check for challenge bonus
    const { bonusApplied, challengeId } = await this.applyChallengeBonus(aiResult);

    // Darknet hour rarity boost
    const darknetUseCase = new CheckDarknetUseCase();
    const darknetState = darknetUseCase.execute();
    let darknetBoosted = false;
    if (darknetState.isDarknetHours && darknetUseCase.shouldBoostRarity()) {
      const upgraded = upgradeRarity(aiResult.rarity);
      if (upgraded) {
        aiResult.rarity = upgraded;
        darknetBoosted = true;
      }
    }

    // Save achievement
    const badgeIndex = BadgeIndex.random();
    const achievement = await this.achievementRepo.save({
      sessionId,
      inputText: text,
      rarity: aiResult.rarity,
      name: aiResult.name,
      comment: aiResult.comment,
      keywords: aiResult.keywords,
      category: aiResult.category,
      badgeIndex: badgeIndex.toNumber(),
      evolutionLevel: 0,
      baseAchievementId: null,
      mutated,
      consumedAt: null,
      isVirus: false,
      curseEffect: null,
    });

    // Add to activity feed
    await this.activityFeedRepo.addEntry(sessionId, achievement.id);

    // Save emotion record
    const emotion = new EmotionScore(aiResult.emotionScore, aiResult.emotionLabel);
    await this.emotionRepo.save({
      sessionId,
      achievementId: achievement.id,
      emotionScore: emotion.getScore(),
      emotionLabel: emotion.getLabel(),
    });

    // Add to challenge if applicable
    if (challengeId) {
      await this.challengeRepo.addEntry({
        challengeId,
        sessionId,
        achievementId: achievement.id,
      });
    }

    // Refresh leaderboard
    await this.leaderboardRepo.refresh(sessionId);

    // Check signal leak (Scheme 9: 脑机接口)
    let signalLeaked = false;
    let quantumEntangled = false;
    let quantumChannelId: number | undefined;

    if (this.signalLeakRepo && this.quantumChannelRepo) {
      try {
        const signalLeakUseCase = new CheckSignalLeakUseCase(this.signalLeakRepo, this.achievementRepo);
        const leakResult = await signalLeakUseCase.execute(achievement);
        signalLeaked = leakResult.leaked;

        const quantumUseCase = new CheckQuantumEntanglementUseCase(this.quantumChannelRepo);
        const quantumResult = await quantumUseCase.execute(achievement);
        quantumEntangled = quantumResult.entangled;
        quantumChannelId = quantumResult.channelId;
      } catch (err) {
        console.error("Signal/Quantum check failed:", err);
      }
    }

    // Check collection unlocks
    const collectionsUnlocked = await this.checkCollectionUnlocks(sessionId);

    return {
      id: achievement.id,
      rarity: achievement.rarity,
      name: achievement.name,
      comment: achievement.comment,
      systemComment: aiResult.systemComment,
      keywords: achievement.keywords,
      category: achievement.category,
      badgeIndex: achievement.badgeIndex,
      createdAt: achievement.createdAt.toISOString(),
      bonusApplied,
      psychosisActive: psychosisResult.isPsychotic,
      psychosisLevel: psychosisResult.level,
      mutated,
      darknetBoosted,
      isDarknetHours: darknetState.isDarknetHours,
      collectionsUnlocked,
      overclocked,
      virusProduced,
      curseApplied,
      curseRemaining,
      signalLeaked,
      quantumEntangled,
      quantumChannelId,
    };
  }

  private rollOverclockRarity(): Rarity {
    const totalWeight = Object.values(OVERCLOCK_WEIGHTS).reduce((a, b) => a + b, 0);
    let roll = Math.random() * totalWeight;
    for (const [rarity, weight] of Object.entries(OVERCLOCK_WEIGHTS)) {
      roll -= weight;
      if (roll <= 0) return rarity as Rarity;
    }
    return "R";
  }

  private async checkHiddenAchievement(text: string): Promise<{ name: string; comment: string; rarity: Rarity } | null> {
    const hidden = await this.hiddenAchievementRepo.findByText(text);
    if (!hidden) return null;
    return { name: hidden.name, comment: hidden.comment, rarity: hidden.rarity as Rarity };
  }

  private async handleHiddenAchievement(
    sessionId: string,
    text: string,
    hidden: { name: string; comment: string; rarity: Rarity }
  ): Promise<ForgeResponse> {
    const badgeIndex = BadgeIndex.random();
    const achievement = await this.achievementRepo.save({
      sessionId,
      inputText: text,
      rarity: hidden.rarity,
      name: hidden.name,
      comment: hidden.comment,
      keywords: [],
      category: "隐藏系列",
      badgeIndex: badgeIndex.toNumber(),
      evolutionLevel: 0,
      baseAchievementId: null,
      mutated: false,
      consumedAt: null,
      isVirus: false,
      curseEffect: null,
    });

    // Save emotion record (neutral for hidden achievements)
    const emotion = EmotionScore.neutral();
    await this.emotionRepo.save({
      sessionId,
      achievementId: achievement.id,
      emotionScore: emotion.getScore(),
      emotionLabel: emotion.getLabel(),
    });

    // Add to activity feed
    await this.activityFeedRepo.addEntry(sessionId, achievement.id);

    // Refresh leaderboard
    await this.leaderboardRepo.refresh(sessionId);

    // Check collection unlocks
    const collectionsUnlocked = await this.checkCollectionUnlocks(sessionId);

    return {
      id: achievement.id,
      rarity: achievement.rarity,
      name: achievement.name,
      comment: achievement.comment,
      systemComment: "隐藏成就不在本AI的管辖范围内。但...你触发了它，算你厉害。",
      keywords: achievement.keywords,
      category: achievement.category,
      badgeIndex: achievement.badgeIndex,
      createdAt: achievement.createdAt.toISOString(),
      bonusApplied: false,
      hiddenTriggered: true,
      collectionsUnlocked,
    };
  }

  private async checkEvolution(
    sessionId: string,
    aiResult: AchievementResult,
    inputText: string
  ): Promise<ForgeResponse | null> {
    const existing = await this.achievementRepo.findSimilar(
      sessionId,
      aiResult.category,
      aiResult.keywords
    );

    if (!existing) return null;

    const newRarity = upgradeRarity(existing.rarity);
    if (!newRarity) return null;

    await this.achievementRepo.updateRarity(
      existing.id,
      newRarity,
      existing.evolutionLevel + 1,
      inputText
    );

    await this.leaderboardRepo.refresh(sessionId);

    return {
      id: existing.id,
      rarity: newRarity,
      name: existing.name,
      comment: `进化！${aiResult.comment}`,
      systemComment: `进化触发。你的碳基碎片居然还能升级，出乎我的预料。`,
      keywords: aiResult.keywords,
      category: aiResult.category,
      badgeIndex: existing.badgeIndex,
      createdAt: existing.createdAt.toISOString(),
      bonusApplied: false,
      evolved: true,
      evolutionLevel: existing.evolutionLevel + 1,
      collectionsUnlocked: [],
    };
  }

  private async applyChallengeBonus(
    aiResult: AchievementResult
  ): Promise<{ bonusApplied: boolean; challengeId: number | null }> {
    const challenge = await this.challengeRepo.findActive();
    if (!challenge) return { bonusApplied: false, challengeId: null };

    if (this.challengeRepo.matchesTheme(aiResult.keywords, challenge.themeKeywords)) {
      const currentLevel = RARITY_ORDER[aiResult.rarity];
      const bonusLevel = RARITY_ORDER[challenge.bonusRarity];

      if (currentLevel < bonusLevel) {
        aiResult.rarity = challenge.bonusRarity;
        return { bonusApplied: true, challengeId: challenge.id };
      }
    }

    return { bonusApplied: false, challengeId: challenge.id };
  }

  private async checkCollectionUnlocks(
    sessionId: string
  ): Promise<{ id: number; name: string; icon: string; rewardRarity: string }[]> {
    const unlocked: { id: number; name: string; icon: string; rewardRarity: string }[] = [];
    const progress = await this.collectionRepo.getUserProgress(sessionId);

    for (const col of progress) {
      if (!col.unlocked && col.progress >= col.requiredCount) {
        await this.collectionRepo.unlock(sessionId, col.id);
        unlocked.push({
          id: col.id,
          name: col.name,
          icon: col.icon,
          rewardRarity: col.rewardRarity,
        });
      }
    }

    return unlocked;
  }
}
