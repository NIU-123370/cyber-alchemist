import { NextRequest, NextResponse } from "next/server";
import { challengeRepo } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, challengeId, achievementId } = await request.json();

    if (!sessionId || !challengeId || !achievementId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    // Check if user is voting for their own achievement
    const owner = await challengeRepo.getEntryOwner(achievementId);
    if (owner === sessionId) {
      return NextResponse.json({ error: "不能给自己的成就投票" }, { status: 400 });
    }

    // Check if challenge exists and is active
    const challenge = await challengeRepo.findById(challengeId);
    if (!challenge || !challenge.isActive) {
      return NextResponse.json({ error: "挑战不存在或已结束" }, { status: 400 });
    }

    await challengeRepo.addVote(challengeId, sessionId, achievementId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Vote error:", error);
    return NextResponse.json(
      { error: error.message || "投票失败" },
      { status: 500 }
    );
  }
}
