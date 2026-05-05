import { NextRequest, NextResponse } from "next/server";
import { memoryEchoRepo, triggerMemoryEchoUseCase } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    const echoes = await memoryEchoRepo.findBySession(sessionId);
    const counts = await memoryEchoRepo.countByCategory(sessionId);

    return NextResponse.json({
      echoes: echoes.map(e => ({
        id: e.id,
        sessionId: e.sessionId,
        category: e.category,
        storyText: e.storyText,
        choiceMade: e.choiceMade,
        rewardTitle: e.rewardTitle,
        rewardBackground: e.rewardBackground,
        createdAt: e.createdAt.toISOString(),
      })),
      categoryCounts: counts,
    });
  } catch (error: any) {
    console.error("Memory Echo GET error:", error);
    return NextResponse.json({ error: error.message || "获取记忆回响失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { sessionId, category } = await request.json();
    if (!sessionId || !category) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const result = await triggerMemoryEchoUseCase.execute(sessionId, category);

    return NextResponse.json({
      echo: {
        id: result.echo.id,
        sessionId: result.echo.sessionId,
        category: result.echo.category,
        storyText: result.echo.storyText,
        choiceMade: result.echo.choiceMade,
        createdAt: result.echo.createdAt.toISOString(),
      },
      isNew: result.isNew,
      choices: result.choices,
    });
  } catch (error: any) {
    console.error("Memory Echo POST error:", error);
    return NextResponse.json({ error: error.message || "触发记忆回响失败" }, { status: 500 });
  }
}
