import { Challenge, ChallengeEntry } from "../entities/Challenge";

export interface IChallengeRepository {
  findActive(): Promise<Challenge | null>;
  findById(id: number): Promise<Challenge | null>;
  addEntry(entry: Omit<ChallengeEntry, "id" | "createdAt">): Promise<void>;
  getLeaderboard(challengeId: number): Promise<{ sessionId: string; nickname: string; count: number; rank: number }[]>;
  matchesTheme(keywords: string[], themeKeywords: string[]): boolean;
  addVote(challengeId: number, sessionId: string, achievementId: number): Promise<void>;
  getVotingLeaderboard(challengeId: number): Promise<{ achievementId: number; name: string; sessionId: string; nickname: string; voteCount: number }[]>;
  getEntryOwner(achievementId: number): Promise<string | null>;
}
