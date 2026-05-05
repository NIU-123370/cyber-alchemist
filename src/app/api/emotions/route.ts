import { NextRequest, NextResponse } from "next/server";
import { emotionRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const days = parseInt(searchParams.get("days") || "30");

    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    const [records, dailyTrend, stats] = await Promise.all([
      emotionRepo.findBySessionWithAchievement(sessionId, days),
      emotionRepo.getDailyTrend(sessionId, days),
      emotionRepo.getStats(sessionId, days),
    ]);

    return NextResponse.json({
      records: records.map((r) => ({
        emotionScore: r.emotionScore,
        emotionLabel: r.emotionLabel,
        createdAt: r.createdAt,
        achievementName: r.achievementName,
        rarity: r.rarity,
      })),
      dailyTrend,
      stats,
    });
  } catch (error: any) {
    console.error("Emotions error:", error);
    return NextResponse.json({ error: "获取情绪数据失败" }, { status: 500 });
  }
}
