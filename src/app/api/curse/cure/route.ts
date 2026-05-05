import { NextRequest, NextResponse } from "next/server";
import { cureCurseUseCase } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, method, friendSessionId } = await request.json();
    if (!sessionId || !method) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    let result;
    if (method === "friend") {
      if (!friendSessionId) {
        return NextResponse.json({ error: "缺少好友 sessionId" }, { status: 400 });
      }
      result = await cureCurseUseCase.executeByFriend(sessionId, friendSessionId);
    } else if (method === "emotion_points") {
      result = await cureCurseUseCase.executeByEmotionPoints(sessionId);
    } else {
      return NextResponse.json({ error: "无效的杀毒方式" }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Curse cure error:", error);
    return NextResponse.json({ error: error.message || "杀毒失败" }, { status: 500 });
  }
}
