import { NextResponse } from "next/server";
import { marketRepo } from "@/infrastructure/container";

export async function GET() {
  try {
    const prices = await marketRepo.calculateCurrentPrices();
    return NextResponse.json({
      trends: prices,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Market API error:", error);
    return NextResponse.json({ error: error.message || "获取市场数据失败" }, { status: 500 });
  }
}
