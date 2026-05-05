export interface Achievement {
  id: number;
  session_id: string;
  input_text: string;
  rarity: "R" | "SR" | "SSR" | "UR";
  name: string;
  comment: string;
  keywords: string[];
  category: string;
  badge_index: number;
  created_at: string;
}

export interface ForgeResponse {
  id: number;
  rarity: "R" | "SR" | "SSR" | "UR";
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

export interface DailyResponse {
  date: string;
  claimed: boolean;
  achievements: Achievement[];
}

export interface GalleryResponse {
  achievements: Achievement[];
  stats: {
    total: number;
    R: number;
    SR: number;
    SSR: number;
    UR: number;
  };
}

export interface AchievementCollection {
  id: number;
  name: string;
  description: string;
  category: string | null;
  requiredCount: number;
  rewardRarity: string;
  icon: string;
  unlocked: boolean;
  unlockedAt: string | null;
  progress: number;
}

export interface EmotionRecord {
  emotionScore: number;
  emotionLabel: string;
  createdAt: string;
  achievementName: string;
  rarity: string;
}

export interface EmotionTrend {
  date: string;
  avgScore: number;
  count: number;
}

export interface EmotionStats {
  avgScore: number;
  minScore: number;
  maxScore: number;
  totalRecords: number;
  dominantEmotion: string;
}

export interface Challenge {
  id: number;
  title: string;
  description: string;
  themeKeywords: string[];
  bonusRarity: string;
  startDate: string;
  endDate: string;
  participantCount: number;
}

const BASE_URL = "/api";

// ========== 核心 API ==========

export async function forgeAchievement(
  text: string,
  sessionId: string,
  modelId?: string,
  overclock?: boolean
): Promise<ForgeResponse> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (modelId) headers["x-ai-model"] = modelId;

  const res = await fetch(`${BASE_URL}/forge`, {
    method: "POST",
    headers,
    body: JSON.stringify({ text, sessionId, overclock }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "炼化失败");
  }

  return res.json();
}

export async function getAchievement(id: number): Promise<Achievement> {
  const res = await fetch(`${BASE_URL}/forge/${id}`);
  if (!res.ok) throw new Error("获取成就失败");
  return res.json();
}

export async function getDaily(sessionId: string): Promise<DailyResponse> {
  const res = await fetch(`${BASE_URL}/daily/${sessionId}`);
  if (!res.ok) throw new Error("获取签到失败");
  return res.json();
}

export async function claimDaily(
  sessionId: string
): Promise<{ success: boolean }> {
  const res = await fetch(`${BASE_URL}/daily/${sessionId}/claim`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("领取失败");
  return res.json();
}

export async function getGallery(sessionId: string): Promise<GalleryResponse> {
  const res = await fetch(`${BASE_URL}/gallery/${sessionId}`);
  if (!res.ok) throw new Error("获取图鉴失败");
  return res.json();
}

export async function syncProfile(
  sessionId: string,
  nickname: string
): Promise<void> {
  await fetch(`${BASE_URL}/session/profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, nickname }),
  });
}

// ========== 图鉴集 API ==========

export async function getCollections(
  sessionId: string
): Promise<{ collections: AchievementCollection[] }> {
  const res = await fetch(`${BASE_URL}/collections?sessionId=${sessionId}`);
  if (!res.ok) throw new Error("获取图鉴集失败");
  return res.json();
}

// ========== 情绪轨迹 API ==========

export async function getEmotions(
  sessionId: string,
  days = 30
): Promise<{
  records: EmotionRecord[];
  dailyTrend: EmotionTrend[];
  stats: EmotionStats;
}> {
  const res = await fetch(
    `${BASE_URL}/emotions?sessionId=${sessionId}&days=${days}`
  );
  if (!res.ok) throw new Error("获取情绪数据失败");
  return res.json();
}

// ========== 挑战赛 API ==========

export interface VotingEntry {
  achievementId: number;
  name: string;
  sessionId: string;
  nickname: string;
  voteCount: number;
}

export async function getActiveChallenge(): Promise<{
  challenge: Challenge | null;
  votingLeaderboard: VotingEntry[];
  isDarknetHours: boolean;
}> {
  const res = await fetch(`${BASE_URL}/challenges/active`);
  if (!res.ok) throw new Error("获取挑战失败");
  return res.json();
}

export async function voteForEntry(
  sessionId: string,
  challengeId: number,
  achievementId: number
): Promise<{ success: boolean }> {
  const res = await fetch(`${BASE_URL}/challenges/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, challengeId, achievementId }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "投票失败");
  }
  return res.json();
}

// ========== 暗网 API ==========

export interface DarknetState {
  isDarknetHours: boolean;
  currentHour: number;
}

export async function getDarknetState(): Promise<DarknetState> {
  const res = await fetch(`${BASE_URL}/darknet`);
  if (!res.ok) throw new Error("获取暗网状态失败");
  return res.json();
}

// ========== 义体熔炉 API ==========

export interface FurnaceResult {
  achievement: {
    id: number;
    rarity: string;
    name: string;
    comment: string;
    systemComment: string;
    keywords: string[];
    category: string;
    badgeIndex: number;
  };
  consumedIds: number[];
}

export async function getConsumableAchievements(sessionId: string): Promise<{
  achievements: Achievement[];
  isOnCooldown: boolean;
  cooldownUntil: string | null;
}> {
  const res = await fetch(`${BASE_URL}/furnace?sessionId=${sessionId}`);
  if (!res.ok) throw new Error("获取熔炉数据失败");
  return res.json();
}

export async function fuseAchievements(
  sessionId: string,
  achievementIds: number[]
): Promise<FurnaceResult> {
  const res = await fetch(`${BASE_URL}/furnace`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, achievementIds }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "融合失败");
  }
  return res.json();
}

// ========== 赛博精神病 API ==========

export interface CyberpsychosisState {
  isPsychotic: boolean;
  level: number;
  consecutiveDays: number;
  recoveryCount: number;
}

export async function getCyberpsychosisState(sessionId: string): Promise<CyberpsychosisState> {
  const res = await fetch(`${BASE_URL}/cyberpsychosis?sessionId=${sessionId}`);
  if (!res.ok) throw new Error("获取精神病状态失败");
  return res.json();
}

// ========== 故事线 API ==========

export async function generateStoryline(
  sessionId: string,
  days = 7
): Promise<{ story: string; achievementCount: number; days: number }> {
  const res = await fetch(`${BASE_URL}/storyline`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, days }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "生成故事线失败");
  }
  return res.json();
}

// ========== 会话 API ==========

export interface SessionInfo {
  id: string;
  nickname: string;
  customTitle: string | null;
  customBackground: string | null;
}

export async function getSession(sessionId: string): Promise<SessionInfo> {
  const res = await fetch(`${BASE_URL}/session/${sessionId}`);
  if (!res.ok) throw new Error("获取会话失败");
  return res.json();
}

// ========== 义体 API ==========

export interface CyberwareSlot {
  slotName: string;
  equippedAchievementId: number | null;
  equippedAchievementName?: string;
  equippedAchievementRarity?: string;
}

export interface SetBonus {
  id: number;
  name: string;
  description: string;
  requiredSlots: string[];
  requiredCategories: string[];
  minAchievements: number;
  glowEffect: string;
  bonusRarity: string;
  active: boolean;
}

export async function getCyberwareSlots(sessionId: string): Promise<{
  slots: CyberwareSlot[];
  setBonuses: SetBonus[];
}> {
  const res = await fetch(`${BASE_URL}/cyberware?sessionId=${sessionId}`);
  if (!res.ok) throw new Error("获取义体数据失败");
  return res.json();
}

export async function equipCyberware(
  sessionId: string,
  slotName: string,
  achievementId: number
): Promise<{ success: boolean }> {
  const res = await fetch(`${BASE_URL}/cyberware`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, slotName, achievementId }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "装配失败");
  }
  return res.json();
}

export async function unequipCyberware(
  sessionId: string,
  slotName: string
): Promise<{ success: boolean }> {
  const res = await fetch(`${BASE_URL}/cyberware?sessionId=${sessionId}&slotName=${slotName}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("卸载失败");
  return res.json();
}

// ========== 日报 API ==========

export interface DailyNews {
  newsDate: string;
  headline: string;
  body: string;
  featuredSessionId: string | null;
  featuredAchievementId: number | null;
  buffType: string | null;
  buffTarget: string | null;
  buffMultiplier: number | null;
  buffDescription: string | null;
}

export async function getDailyNews(): Promise<{ news: DailyNews | null }> {
  const res = await fetch(`${BASE_URL}/news`);
  if (!res.ok) throw new Error("获取日报失败");
  return res.json();
}

export async function generateDailyNews(): Promise<{ news: DailyNews }> {
  const res = await fetch(`${BASE_URL}/news/generate`, { method: "POST" });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "生成日报失败");
  }
  return res.json();
}

// ========== 记忆回响 API ==========

export interface MemoryEcho {
  id: number;
  category: string;
  storyText: string;
  choiceMade: string | null;
  rewardTitle: string | null;
  rewardBackground: string | null;
  createdAt: string;
}

export interface MemoryEchoProgress {
  category: string;
  count: number;
  required: number;
  unlocked: boolean;
  echo: MemoryEcho | null;
}

export async function getMemoryEchoes(sessionId: string): Promise<{
  echoes: MemoryEcho[];
  progress: MemoryEchoProgress[];
}> {
  const res = await fetch(`${BASE_URL}/memory-echo?sessionId=${sessionId}`);
  if (!res.ok) throw new Error("获取记忆回响失败");
  return res.json();
}

export async function triggerMemoryEcho(sessionId: string, category: string): Promise<{
  echo: MemoryEcho;
  choices: { key: string; label: string; description: string }[];
}> {
  const res = await fetch(`${BASE_URL}/memory-echo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, category }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "触发记忆回响失败");
  }
  return res.json();
}

export async function chooseMemoryEcho(
  echoId: number,
  sessionId: string,
  choice: string
): Promise<{ success: boolean; rewardTitle: string; rewardBackground: string }> {
  const res = await fetch(`${BASE_URL}/memory-echo/${echoId}/choose`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, choice }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "选择失败");
  }
  return res.json();
}

// ========== 诅咒 API ==========

export interface CurseState {
  activeCurse: string | null;
  curseRemainingForges: number;
  viruses: {
    id: number;
    achievementId: number;
    achievementName: string;
    curseText: string;
    curseDuration: number;
    cured: boolean;
    curedBySessionId: string | null;
    curedAt: string | null;
  }[];
}

export async function getCurseState(sessionId: string): Promise<CurseState> {
  const res = await fetch(`${BASE_URL}/curse?sessionId=${sessionId}`);
  if (!res.ok) throw new Error("获取诅咒状态失败");
  return res.json();
}

export async function cureCurse(
  sessionId: string,
  method: "friend" | "emotion_points",
  friendSessionId?: string
): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${BASE_URL}/curse/cure`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, method, friendSessionId }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "解除诅咒失败");
  }
  return res.json();
}

// City
export interface CityData {
  totalAchievements: number;
  todayAchievements: number;
  activeUsers: number;
  rarities: { R: number; SR: number; SSR: number; UR: number };
  buildings: {
    slums: number;
    socialDistrict: number;
    disciplineTower: number;
    slackerAlley: number;
    corporateTower: number;
  };
  billboard: { id: number; name: string; nickname: string; category: string; createdAt: string }[];
}

export async function getCityData(): Promise<CityData> {
  const res = await fetch(`${BASE_URL}/city`);
  if (!res.ok) throw new Error("获取城市数据失败");
  return res.json();
}

// Signal Leaks (Scheme 9)
export interface SignalLeak {
  id: number;
  achievementId: number;
  sourceSessionId: string;
  leakScore: number;
  decoded: boolean;
  createdAt: string;
  achievementName?: string;
  achievementRarity?: string;
  sourceNickname?: string;
}

export async function getSignalLeaks(sessionId: string): Promise<{ leaks: SignalLeak[] }> {
  const res = await fetch(`${BASE_URL}/signal-leak?sessionId=${sessionId}`);
  if (!res.ok) throw new Error("获取信号泄露失败");
  return res.json();
}

export async function decodeSignalLeak(
  sessionId: string,
  leakId: number
): Promise<{ success: boolean; achievement: any }> {
  const res = await fetch(`${BASE_URL}/signal-leak`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, leakId }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "解码失败");
  }
  return res.json();
}

// Quantum Channels (Scheme 9)
export interface QuantumChannel {
  id: number;
  partnerNickname: string;
  matchedKeywords: string[];
  expiresAt: string;
  createdAt: string;
}

export interface QuantumMessage {
  id: number;
  senderId: string;
  senderNickname: string;
  message: string;
  createdAt: string;
}

export async function getQuantumChannels(sessionId: string): Promise<{ channels: QuantumChannel[] }> {
  const res = await fetch(`${BASE_URL}/quantum?sessionId=${sessionId}`);
  if (!res.ok) throw new Error("获取量子频道失败");
  return res.json();
}

export async function getQuantumMessages(
  channelId: number,
  sessionId: string
): Promise<{ messages: QuantumMessage[]; partnerNickname: string }> {
  const res = await fetch(`${BASE_URL}/quantum/${channelId}?sessionId=${sessionId}`);
  if (!res.ok) throw new Error("获取消息失败");
  return res.json();
}

export async function sendQuantumMessage(
  channelId: number,
  sessionId: string,
  message: string
): Promise<{ success: boolean }> {
  const res = await fetch(`${BASE_URL}/quantum/${channelId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, message }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "发送失败");
  }
  return res.json();
}

// Market (Scheme 11)
export interface MarketTrend {
  category: string;
  currentPrice: number;
  priceChange: number;
  achievementCount: number;
  weekAvg: number;
  trend: "up" | "down" | "stable";
}

export interface MarketData {
  trends: MarketTrend[];
  lastUpdated: string;
}

export async function getMarketData(): Promise<MarketData> {
  const res = await fetch(`${BASE_URL}/market`);
  if (!res.ok) throw new Error("获取市场数据失败");
  return res.json();
}

export async function rewriteAchievement(
  sessionId: string,
  achievementId: number
): Promise<{ success: boolean; newAchievement: any; fee: number }> {
  const res = await fetch(`${BASE_URL}/trades/rewrite`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, achievementId }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "改写失败");
  }
  return res.json();
}
