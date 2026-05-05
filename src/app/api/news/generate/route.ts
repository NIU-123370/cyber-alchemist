import { NextResponse } from "next/server";
import { generateNewsUseCase } from "@/infrastructure/container";

export async function POST() {
  try {
    const news = await generateNewsUseCase.execute();

    return NextResponse.json({
      news: {
        id: news.id,
        newsDate: news.newsDate.toISOString(),
        headline: news.headline,
        body: news.body,
        buffType: news.buffType,
        buffTarget: news.buffTarget,
        buffMultiplier: news.buffMultiplier,
        buffDescription: news.buffDescription,
        createdAt: news.createdAt.toISOString(),
      },
    });
  } catch (error: any) {
    console.error("News generate error:", error);
    return NextResponse.json({ error: error.message || "生成日报失败" }, { status: 500 });
  }
}
