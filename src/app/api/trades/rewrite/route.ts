import { NextRequest, NextResponse } from "next/server";
import { rewriteAchievementUseCase } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, achievementId } = await request.json();
    if (!sessionId || !achievementId) {
      return NextResponse.json({ error: "缺少参数" }, { status: 400 });
    }

    const result = await rewriteAchievementUseCase.execute(sessionId, achievementId);

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      newAchievement: result.newAchievement
        ? {
            id: result.newAchievement.id,
            name: result.newAchievement.name,
            rarity: result.newAchievement.rarity,
            comment: result.newAchievement.comment,
            category: result.newAchievement.category,
          }
        : null,
      fee: result.fee,
      message: result.message,
    });
  } catch (error: any) {
    console.error("Rewrite error:", error);
    return NextResponse.json({ error: error.message || "改写失败" }, { status: 500 });
  }
}
