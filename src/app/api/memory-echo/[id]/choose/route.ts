import { NextRequest, NextResponse } from "next/server";
import { triggerMemoryEchoUseCase } from "@/infrastructure/container";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { sessionId, choiceId } = await request.json();
    if (!sessionId || !choiceId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const echoId = parseInt(params.id);
    if (isNaN(echoId)) {
      return NextResponse.json({ error: "无效的回响ID" }, { status: 400 });
    }

    const result = await triggerMemoryEchoUseCase.makeChoice(sessionId, echoId, choiceId);

    return NextResponse.json({
      success: true,
      rewardTitle: result.rewardTitle,
      rewardBackground: result.rewardBackground,
    });
  } catch (error: any) {
    console.error("Memory Echo choose error:", error);
    return NextResponse.json({ error: error.message || "选择失败" }, { status: 500 });
  }
}
