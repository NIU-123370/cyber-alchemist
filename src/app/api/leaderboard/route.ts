import { NextRequest, NextResponse } from "next/server";
import { leaderboardRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = (searchParams.get("type") || "weighted") as "weighted" | "ur" | "ssr";
    const limit = Math.min(Number(searchParams.get("limit")) || 50, 100);
    const offset = Number(searchParams.get("offset")) || 0;
    const sessionId = searchParams.get("sessionId");

    const [entries, total, myRank] = await Promise.all([
      leaderboardRepo.getTop(type, limit, offset),
      leaderboardRepo.getTotal(),
      sessionId ? leaderboardRepo.getUserRank(sessionId) : Promise.resolve(null),
    ]);

    const rankedEntries = entries.map((entry, index) => ({
      rank: offset + index + 1,
      ...entry,
      weightedScore: Number(entry.weightedScore),
    }));

    return NextResponse.json({
      entries: rankedEntries,
      total,
      myRank: myRank ?? undefined,
    });
  } catch (error: any) {
    console.error("Leaderboard error:", error);
    return NextResponse.json(
      { error: error.message || "获取排行榜失败" },
      { status: 500 }
    );
  }
}
