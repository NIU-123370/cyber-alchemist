import { NextRequest, NextResponse } from "next/server";
import { activityFeedRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);
    const offset = Number(searchParams.get("offset")) || 0;

    if (!sessionId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const [activities, total] = await Promise.all([
      activityFeedRepo.getFeed(sessionId, limit, offset),
      activityFeedRepo.getFeedCount(sessionId),
    ]);

    return NextResponse.json({ activities, total });
  } catch (error: any) {
    console.error("Activity feed error:", error);
    return NextResponse.json(
      { error: error.message || "获取动态失败" },
      { status: 500 }
    );
  }
}
