import { AchievementRepository } from "./db/AchievementRepository";
import { SessionRepository } from "./db/SessionRepository";
import { EmotionRepository } from "./db/EmotionRepository";
import { LeaderboardRepository } from "./db/LeaderboardRepository";
import { CollectionRepository } from "./db/CollectionRepository";
import { TradeRepository } from "./db/TradeRepository";
import { ChallengeRepository } from "./db/ChallengeRepository";
import { HiddenAchievementRepository } from "./db/HiddenAchievementRepository";
import { DailyCheckinRepository } from "./db/DailyCheckinRepository";
import { ActivityFeedRepository } from "./db/ActivityFeedRepository";
import { FollowRepository } from "./db/FollowRepository";
import { CyberpsychosisRepository } from "./db/CyberpsychosisRepository";
import { CyberwareRepository } from "./db/CyberwareRepository";
import { NewsRepository } from "./db/NewsRepository";
import { MemoryEchoRepository } from "./db/MemoryEchoRepository";
import { CurseRepository } from "./db/CurseRepository";
import { SignalLeakRepository } from "./db/SignalLeakRepository";
import { QuantumChannelRepository } from "./db/QuantumChannelRepository";
import { MarketRepository } from "./db/MarketRepository";
import { AIService } from "./ai/AIService";

import { ForgeAchievementUseCase } from "../application/forge-achievement";
import { GetGalleryUseCase } from "../application/get-gallery";
import { ClaimDailyUseCase } from "../application/claim-daily";
import { GenerateDailyUseCase } from "../application/generate-daily";
import { FurnaceFuseUseCase } from "../application/furnace-fuse";
import { EquipCyberwareUseCase, UnequipCyberwareUseCase } from "../application/equip-cyberware";
import { CheckEvolutionUseCase } from "../application/check-evolution";
import { GenerateNewsUseCase } from "../application/generate-news";
import { TriggerMemoryEchoUseCase } from "../application/trigger-memory-echo";
import { CureCurseUseCase } from "../application/cure-curse";
import { CheckSignalLeakUseCase } from "../application/check-signal-leak";
import { CheckQuantumEntanglementUseCase } from "../application/check-quantum-entanglement";
import { CalculateMarketPricesUseCase } from "../application/calculate-market-prices";
import { RewriteAchievementUseCase } from "../application/rewrite-achievement";

// Singleton repositories
export const achievementRepo = new AchievementRepository();
export const sessionRepo = new SessionRepository();
export const emotionRepo = new EmotionRepository();
export const leaderboardRepo = new LeaderboardRepository();
export const collectionRepo = new CollectionRepository();
export const tradeRepo = new TradeRepository();
export const challengeRepo = new ChallengeRepository();
export const hiddenAchievementRepo = new HiddenAchievementRepository();
export const dailyCheckinRepo = new DailyCheckinRepository();
export const activityFeedRepo = new ActivityFeedRepository();
export const followRepo = new FollowRepository();
export const cyberpsychosisRepo = new CyberpsychosisRepository();
export const cyberwareRepo = new CyberwareRepository();
export const newsRepo = new NewsRepository();
export const memoryEchoRepo = new MemoryEchoRepository();
export const curseRepo = new CurseRepository();
export const signalLeakRepo = new SignalLeakRepository();
export const quantumChannelRepo = new QuantumChannelRepository();
export const marketRepo = new MarketRepository();
export const aiService = new AIService();

// Singleton use cases
export const forgeAchievementUseCase = new ForgeAchievementUseCase(
  achievementRepo,
  sessionRepo,
  aiService,
  collectionRepo,
  emotionRepo,
  challengeRepo,
  leaderboardRepo,
  hiddenAchievementRepo,
  activityFeedRepo,
  cyberpsychosisRepo,
  curseRepo,
  signalLeakRepo,
  quantumChannelRepo
);

export const getGalleryUseCase = new GetGalleryUseCase(achievementRepo);

export const claimDailyUseCase = new ClaimDailyUseCase(dailyCheckinRepo);

export const generateDailyUseCase = new GenerateDailyUseCase(
  sessionRepo,
  achievementRepo,
  dailyCheckinRepo,
  aiService
);

export const furnaceFuseUseCase = new FurnaceFuseUseCase(
  achievementRepo,
  sessionRepo,
  aiService,
  leaderboardRepo
);

export const equipCyberwareUseCase = new EquipCyberwareUseCase(cyberwareRepo, achievementRepo);
export const unequipCyberwareUseCase = new UnequipCyberwareUseCase(cyberwareRepo);
export const checkEvolutionUseCase = new CheckEvolutionUseCase(cyberwareRepo, achievementRepo, leaderboardRepo);
export const generateNewsUseCase = new GenerateNewsUseCase(newsRepo, achievementRepo, sessionRepo, aiService);
export const triggerMemoryEchoUseCase = new TriggerMemoryEchoUseCase(memoryEchoRepo, achievementRepo, sessionRepo, aiService);
export const cureCurseUseCase = new CureCurseUseCase(curseRepo, followRepo, emotionRepo);
export const checkSignalLeakUseCase = new CheckSignalLeakUseCase(signalLeakRepo, achievementRepo);
export const checkQuantumEntanglementUseCase = new CheckQuantumEntanglementUseCase(quantumChannelRepo);
export const calculateMarketPricesUseCase = new CalculateMarketPricesUseCase(marketRepo);
export const rewriteAchievementUseCase = new RewriteAchievementUseCase(achievementRepo, aiService, leaderboardRepo);
