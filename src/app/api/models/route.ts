import { NextResponse } from "next/server";
import { aiService } from "@/infrastructure/container";

export async function GET() {
  return NextResponse.json({ models: aiService.getAvailableModels() });
}
