import { NextResponse } from "next/server";
import { newsRepo } from "@/infrastructure/container";

export async function GET() {
  try {
    const news = await newsRepo.findLatest();

    if (!news) {
      return NextResponse.json({ news: null });
    }

    return NextResponse.json({
      news: {
        id: news.id,
        newsDate: news.newsDate.toISOString(),
        headline: news.headline,
        body: news.body,
        featuredSessionId: news.featuredSessionId,
        featuredAchievementId: news.featuredAchievementId,
        buffType: news.buffType,
        buffTarget: news.buffTarget,
        buffMultiplier: news.buffMultiplier,
        buffDescription: news.buffDescription,
        createdAt: news.createdAt.toISOString(),
      },
    });
  } catch (error: any) {
    console.error("News GET error:", error);
    return NextResponse.json({ error: error.message || "获取日报失败" }, { status: 500 });
  }
}
