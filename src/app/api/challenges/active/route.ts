import { NextRequest, NextResponse } from "next/server";
import { challengeRepo } from "@/infrastructure/container";
import { CheckDarknetUseCase } from "@/application/check-darknet";

export async function GET(request: NextRequest) {
  try {
    const challenge = await challengeRepo.findActive();
    let votingLeaderboard: any[] = [];

    if (challenge) {
      votingLeaderboard = await challengeRepo.getVotingLeaderboard(challenge.id);
    }

    const darknetUseCase = new CheckDarknetUseCase();
    const darknetState = darknetUseCase.execute();

    return NextResponse.json({
      challenge,
      votingLeaderboard,
      isDarknetHours: darknetState.isDarknetHours,
    });
  } catch (error: any) {
    console.error("Active challenge error:", error);
    return NextResponse.json(
      { error: error.message || "获取挑战失败" },
      { status: 500 }
    );
  }
}
