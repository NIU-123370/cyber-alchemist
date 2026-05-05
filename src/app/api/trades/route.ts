import { NextRequest, NextResponse } from "next/server";
import { tradeRepo, achievementRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const type = (searchParams.get("type") || "all") as "sent" | "received" | "all";

    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    const trades = await tradeRepo.findByUser(sessionId, type);
    return NextResponse.json({
      trades: trades.map((t) => ({
        id: t.id,
        senderId: t.senderId,
        receiverId: t.receiverId,
        senderNickname: t.senderNickname,
        receiverNickname: t.receiverNickname,
        offeredAchievementId: t.offeredAchievementId,
        offeredName: t.offeredName,
        offeredRarity: t.offeredRarity,
        requestedAchievementId: t.requestedAchievementId,
        requestedName: t.requestedName,
        requestedRarity: t.requestedRarity,
        status: t.status,
        createdAt: t.createdAt,
      })),
    });
  } catch (error: any) {
    console.error("Trades GET error:", error);
    return NextResponse.json({ error: "获取交易列表失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { senderId, receiverId, offeredAchievementId, requestedAchievementId } =
      await request.json();

    if (!senderId || !receiverId || !offeredAchievementId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    if (senderId === receiverId) {
      return NextResponse.json({ error: "不能与自己交易" }, { status: 400 });
    }

    // Verify sender owns the offered achievement
    const offered = await achievementRepo.findById(offeredAchievementId);
    if (!offered || offered.sessionId !== senderId) {
      return NextResponse.json({ error: "你没有这个成就" }, { status: 400 });
    }

    // If requested achievement specified, verify receiver owns it
    if (requestedAchievementId) {
      const requested = await achievementRepo.findById(requestedAchievementId);
      if (!requested || requested.sessionId !== receiverId) {
        return NextResponse.json({ error: "对方没有这个成就" }, { status: 400 });
      }
    }

    const trade = await tradeRepo.create({
      senderId,
      receiverId,
      offeredAchievementId,
      requestedAchievementId: requestedAchievementId || null,
    });

    return NextResponse.json({ success: true, tradeId: trade.id });
  } catch (error: any) {
    console.error("Trades POST error:", error);
    return NextResponse.json({ error: "发起交易失败" }, { status: 500 });
  }
}
