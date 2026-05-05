export interface FollowStatus {
  following: boolean;
  followedBy: boolean;
  isMutual: boolean;
}

export interface FollowerInfo {
  sessionId: string;
  nickname: string;
  avatarSeed: string;
  totalAchievements: number;
}

export interface IFollowRepository {
  follow(followerId: string, followingId: string): Promise<void>;
  unfollow(followerId: string, followingId: string): Promise<void>;
  getStatus(sessionId: string, targetId: string): Promise<FollowStatus>;
  getFollowers(sessionId: string, limit: number, offset: number): Promise<{ users: FollowerInfo[]; total: number }>;
  getFollowing(sessionId: string, limit: number, offset: number): Promise<{ users: FollowerInfo[]; total: number }>;
}
