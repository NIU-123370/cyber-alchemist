import { NextRequest, NextResponse } from "next/server";
import { challengeRepo } from "@/infrastructure/container";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const challengeId = Number(params.id);
    const entries = await challengeRepo.getLeaderboard(challengeId);

    const rankedEntries = entries.map((entry, index) => ({
      rank: index + 1,
      sessionId: entry.sessionId,
      nickname: entry.nickname,
      achievementCount: entry.count,
      bestRarity: "R",
    }));

    return NextResponse.json({ entries: rankedEntries });
  } catch (error: any) {
    console.error("Challenge leaderboard error:", error);
    return NextResponse.json(
      { error: error.message || "获取排行榜失败" },
      { status: 500 }
    );
  }
}
