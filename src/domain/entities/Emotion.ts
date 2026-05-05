export interface EmotionRecord {
  id: number;
  sessionId: string;
  achievementId: number;
  emotionScore: number;
  emotionLabel: string;
  createdAt: Date;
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
