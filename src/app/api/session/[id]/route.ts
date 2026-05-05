import { NextRequest, NextResponse } from "next/server";
import { sessionRepo } from "@/infrastructure/container";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await sessionRepo.findById(params.id);
    if (!session) {
      return NextResponse.json({ error: "会话不存在" }, { status: 404 });
    }
    return NextResponse.json({
      id: session.id,
      nickname: session.nickname,
      customTitle: session.customTitle,
      customBackground: session.customBackground,
    });
  } catch (error: any) {
    console.error("Session fetch error:", error);
    return NextResponse.json(
      { error: error.message || "获取失败" },
      { status: 500 }
    );
  }
}
