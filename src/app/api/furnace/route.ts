import { NextRequest, NextResponse } from "next/server";
import { achievementRepo, sessionRepo, furnaceFuseUseCase } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    const consumable = await achievementRepo.findConsumable(sessionId);
    const lastFurnace = await sessionRepo.getLastFurnaceTime(sessionId);

    let isOnCooldown = false;
    let cooldownUntil: string | null = null;

    if (lastFurnace) {
      const hoursSince = (Date.now() - lastFurnace.getTime()) / (1000 * 60 * 60);
      if (hoursSince < 24) {
        isOnCooldown = true;
        cooldownUntil = new Date(lastFurnace.getTime() + 24 * 60 * 60 * 1000).toISOString();
      }
    }

    return NextResponse.json({
      achievements: consumable.map(a => ({
        id: a.id,
        name: a.name,
        comment: a.comment,
        rarity: a.rarity,
        keywords: a.keywords,
        category: a.category,
        badgeIndex: a.badgeIndex,
        createdAt: a.createdAt.toISOString(),
      })),
      isOnCooldown,
      cooldownUntil,
    });
  } catch (error: any) {
    console.error("Furnace GET error:", error);
    return NextResponse.json(
      { error: error.message || "获取熔炉数据失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { sessionId, achievementIds } = await request.json();

    if (!sessionId || !Array.isArray(achievementIds)) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const result = await furnaceFuseUseCase.execute({ sessionId, achievementIds });
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Furnace POST error:", error);
    return NextResponse.json(
      { error: error.message || "熔炉融合失败" },
      { status: 500 }
    );
  }
}
