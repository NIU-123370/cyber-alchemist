export interface CyberpsychosisState {
  id: number;
  sessionId: string;
  psychosisLevel: number;
  consecutiveNegativeDays: number;
  totalNegativeInputs: number;
  isActive: boolean;
  lastCheckDate: Date | null;
  recoveryCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CyberpsychosisCheckResult {
  isPsychotic: boolean;
  level: number;
  shouldMutate: boolean;
  consecutiveDays: number;
}

export const PSYCHOSIS_THRESHOLDS = {
  ACTIVATE_LEVEL: 60,
  MUTATE_LEVEL: 60,
  DEACTIVATE_LEVEL: 20,
  DAILY_NEGATIVE_INCREMENT: 15,
  DAILY_DECAY: 5,
  POSITIVE_RECOVERY: 20,
  NEGATIVE_KEYWORDS: ["摆烂", "破防", "崩溃", "累死", "不想", "烦死", "绝望", "躺平", "废物", "垃圾"],
};
