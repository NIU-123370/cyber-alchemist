export interface DailyCheckin {
  id: number;
  sessionId: string;
  checkinDate: string;
  achievementIds: number[];
  claimed: boolean;
}

export interface IDailyCheckinRepository {
  findByDate(sessionId: string, date: string): Promise<DailyCheckin | null>;
  save(checkin: Omit<DailyCheckin, "id">): Promise<void>;
  claim(sessionId: string, date: string): Promise<boolean>;
}
