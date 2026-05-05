import { NextRequest, NextResponse } from "next/server";
import { achievementRepo, aiService } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, days = 7 } = await request.json();

    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    // Get recent achievements (limit 20, which covers most 7-day windows)
    const achievements = await achievementRepo.findBySession(sessionId, 20, 0);

    if (achievements.length < 2) {
      return NextResponse.json(
        { error: "需要至少 2 个成就才能生成故事线" },
        { status: 400 }
      );
    }

    const story = await aiService.generateStoryline(
      achievements.map((a) => ({ name: a.name, comment: a.comment, rarity: a.rarity }))
    );

    return NextResponse.json({
      story,
      achievementCount: achievements.length,
      days,
    });
  } catch (error: any) {
    console.error("Storyline error:", error);
    return NextResponse.json({ error: "生成故事线失败" }, { status: 500 });
  }
}
