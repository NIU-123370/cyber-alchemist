import { NextRequest, NextResponse } from "next/server";
import { generateDailyUseCase } from "@/infrastructure/container";

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  const result = await generateDailyUseCase.execute({ sessionId: params.sessionId });
  return NextResponse.json(result);
}
