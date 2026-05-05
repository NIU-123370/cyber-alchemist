import { NextRequest, NextResponse } from "next/server";
import { forgeAchievementUseCase } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    const { text, sessionId, overclock } = await request.json();

    if (!text || !sessionId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const modelId = request.headers.get("x-ai-model") || undefined;
    const result = await forgeAchievementUseCase.execute({ sessionId, text, modelId, overclock });
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Forge error:", error);
    return NextResponse.json(
      { error: error.message || "炼化失败，请稍后再试" },
      { status: 500 }
    );
  }
}
