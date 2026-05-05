import { NextRequest, NextResponse } from "next/server";
import { leaderboardRepo } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    await leaderboardRepo.refreshAll();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Leaderboard refresh error:", error);
    return NextResponse.json(
      { error: error.message || "刷新排行榜失败" },
      { status: 500 }
    );
  }
}
