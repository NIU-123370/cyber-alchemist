export interface ActivityFeedEntry {
  id: number;
  userId: string;
  nickname: string;
  achievementId: number;
  achievementName: string;
  rarity: string;
  createdAt: Date;
}

export interface IActivityFeedRepository {
  addEntry(sessionId: string, achievementId: number): Promise<void>;
  getFeed(viewerSessionId: string, limit: number, offset: number): Promise<ActivityFeedEntry[]>;
  getFeedCount(viewerSessionId: string): Promise<number>;
}
