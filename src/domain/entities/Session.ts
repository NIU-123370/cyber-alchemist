export interface Session {
  id: string;
  nickname: string;
  avatarSeed: string;
  bio: string;
  customTitle: string | null;
  customBackground: string | null;
  createdAt: Date;
}

export interface SessionStats {
  totalAchievements: number;
  urCount: number;
  ssrCount: number;
  srCount: number;
  rCount: number;
  weightedScore: number;
  followerCount: number;
  followingCount: number;
}
