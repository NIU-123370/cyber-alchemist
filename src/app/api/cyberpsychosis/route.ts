import { NextRequest, NextResponse } from "next/server";
import { cyberpsychosisRepo, emotionRepo } from "@/infrastructure/container";
import { CheckCyberpsychosisUseCase } from "@/application/check-cyberpsychosis";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    const useCase = new CheckCyberpsychosisUseCase(cyberpsychosisRepo, emotionRepo);
    const result = await useCase.execute(sessionId);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Cyberpsychosis check error:", error);
    return NextResponse.json(
      { error: error.message || "检查失败" },
      { status: 500 }
    );
  }
}
