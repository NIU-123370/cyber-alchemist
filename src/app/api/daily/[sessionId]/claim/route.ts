import { NextRequest, NextResponse } from "next/server";
import { claimDailyUseCase } from "@/infrastructure/container";

export async function POST(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    await claimDailyUseCase.execute({ sessionId: params.sessionId });
    return NextResponse.json({
      success: true,
      message: "签到成就已领取！",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "领取失败" },
      { status: 400 }
    );
  }
}
