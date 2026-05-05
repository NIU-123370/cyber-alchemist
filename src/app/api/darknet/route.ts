import { NextResponse } from "next/server";
import { CheckDarknetUseCase } from "@/application/check-darknet";

export async function GET() {
  try {
    const useCase = new CheckDarknetUseCase();
    const state = useCase.execute();
    return NextResponse.json(state);
  } catch (error: any) {
    console.error("Darknet state error:", error);
    return NextResponse.json(
      { error: error.message || "获取暗网状态失败" },
      { status: 500 }
    );
  }
}
