import { NextRequest, NextResponse } from "next/server";
import { curseRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    const curseState = await curseRepo.getCurseState(sessionId);
    const viruses = await curseRepo.findAllViruses(sessionId);

    return NextResponse.json({
      activeCurse: curseState.activeCurse,
      curseRemainingForges: curseState.curseRemainingForges,
      viruses: viruses.map(v => ({
        id: v.id,
        achievementId: v.achievementId,
        curseText: v.curseText,
        curseDuration: v.curseDuration,
        cured: v.cured,
        curedBySessionId: v.curedBySessionId,
        curedAt: v.curedAt?.toISOString() || null,
        createdAt: v.createdAt.toISOString(),
      })),
    });
  } catch (error: any) {
    console.error("Curse GET error:", error);
    return NextResponse.json({ error: error.message || "获取诅咒状态失败" }, { status: 500 });
  }
}
