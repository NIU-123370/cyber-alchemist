import { NextRequest, NextResponse } from "next/server";
import { followRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const targetId = searchParams.get("targetId");

    if (!sessionId || !targetId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const status = await followRepo.getStatus(sessionId, targetId);

    return NextResponse.json(status);
  } catch (error: any) {
    console.error("Follow status error:", error);
    return NextResponse.json(
      { error: error.message || "获取状态失败" },
      { status: 500 }
    );
  }
}
