import { NextRequest, NextResponse } from "next/server";
import { followRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const type = searchParams.get("type") || "followers";
    const limit = Math.min(Number(searchParams.get("limit")) || 50, 100);
    const offset = Number(searchParams.get("offset")) || 0;

    if (!sessionId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const result = type === "following"
      ? await followRepo.getFollowing(sessionId, limit, offset)
      : await followRepo.getFollowers(sessionId, limit, offset);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Follow list error:", error);
    return NextResponse.json(
      { error: error.message || "获取列表失败" },
      { status: 500 }
    );
  }
}
