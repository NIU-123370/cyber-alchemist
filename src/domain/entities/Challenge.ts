import { Rarity } from "./Achievement";

export interface Challenge {
  id: number;
  title: string;
  description: string;
  themeKeywords: string[];
  bonusRarity: Rarity;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  participantCount: number;
}

export interface ChallengeEntry {
  id: number;
  challengeId: number;
  sessionId: string;
  achievementId: number;
  createdAt: Date;
}
