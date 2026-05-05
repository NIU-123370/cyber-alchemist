import { NextRequest, NextResponse } from "next/server";
import { quantumChannelRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    // Cleanup expired channels first
    await quantumChannelRepo.cleanupExpired();

    const channels = await quantumChannelRepo.findActiveByUser(sessionId);
    return NextResponse.json({ channels });
  } catch (error: any) {
    console.error("Quantum GET error:", error);
    return NextResponse.json({ error: error.message || "获取量子频道失败" }, { status: 500 });
  }
}
