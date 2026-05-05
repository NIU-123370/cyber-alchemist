import { NextRequest, NextResponse } from "next/server";
import { sessionRepo } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, nickname } = await request.json();

    if (!sessionId || !nickname) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    await sessionRepo.create({ id: sessionId, nickname });

    return NextResponse.json({ success: true, nickname });
  } catch (error: any) {
    console.error("Profile sync error:", error);
    return NextResponse.json(
      { error: error.message || "同步失败" },
      { status: 500 }
    );
  }
}
