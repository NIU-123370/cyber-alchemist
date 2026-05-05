import { NextRequest, NextResponse } from "next/server";
import { achievementRepo, challengeRepo } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, challengeId, achievementId } = await request.json();

    if (!sessionId || !challengeId || !achievementId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    // Verify achievement belongs to user
    const achievement = await achievementRepo.findById(achievementId);
    if (!achievement || achievement.sessionId !== sessionId) {
      return NextResponse.json({ error: "成就不存在" }, { status: 404 });
    }

    await challengeRepo.addEntry({
      challengeId,
      sessionId,
      achievementId,
    });

    return NextResponse.json({ success: true, bonusApplied: false });
  } catch (error: any) {
    console.error("Challenge submit error:", error);
    return NextResponse.json(
      { error: error.message || "提交失败" },
      { status: 500 }
    );
  }
}
