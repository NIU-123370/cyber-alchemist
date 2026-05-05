import { NextRequest, NextResponse } from "next/server";
import { sessionRepo, getGalleryUseCase } from "@/infrastructure/container";

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;

    const [session, gallery] = await Promise.all([
      sessionRepo.findById(sessionId),
      getGalleryUseCase.execute({ sessionId }),
    ]);

    return NextResponse.json({
      nickname: session?.nickname || "匿名行者",
      achievements: gallery.achievements,
      stats: gallery.stats,
    });
  } catch (error: any) {
    console.error("Friend gallery error:", error);
    return NextResponse.json(
      { error: error.message || "获取好友图鉴失败" },
      { status: 500 }
    );
  }
}
