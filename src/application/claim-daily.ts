import { IDailyCheckinRepository } from "../domain/ports/IDailyCheckinRepository";

export interface ClaimDailyRequest {
  sessionId: string;
}

export interface ClaimDailyResponse {
  claimed: boolean;
}

export class ClaimDailyUseCase {
  constructor(private dailyCheckinRepo: IDailyCheckinRepository) {}

  async execute(request: ClaimDailyRequest): Promise<ClaimDailyResponse> {
    const today = new Date().toISOString().split("T")[0];
    const success = await this.dailyCheckinRepo.claim(request.sessionId, today);
    if (!success) {
      throw new Error("今日已领取或无签到记录");
    }
    return { claimed: true };
  }
}
