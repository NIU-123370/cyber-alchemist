import { NextRequest, NextResponse } from "next/server";
import { collectionRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId") || "";

    const collections = await collectionRepo.getUserProgress(sessionId);

    return NextResponse.json({ collections });
  } catch (error: any) {
    console.error("Collections error:", error);
    return NextResponse.json({ error: "获取图鉴集失败" }, { status: 500 });
  }
}
