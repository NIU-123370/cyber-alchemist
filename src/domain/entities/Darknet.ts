export interface DarknetState {
  isDarknetHours: boolean;
  currentHour: number;
}

export interface ChallengeVote {
  id: number;
  challengeId: number;
  sessionId: string;
  achievementId: number;
  createdAt: Date;
}

export const DARKNET_CONFIG = {
  START_HOUR: 2,
  END_HOUR: 4,
  UR_BOOST_RATE: 3,
  BASE_UPGRADE_CHANCE: 0.15,
};
