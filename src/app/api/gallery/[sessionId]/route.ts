import { NextRequest, NextResponse } from "next/server";
import { getGalleryUseCase } from "@/infrastructure/container";

export async function GET(
  request: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  const result = await getGalleryUseCase.execute({ sessionId: params.sessionId });
  return NextResponse.json(result);
}
