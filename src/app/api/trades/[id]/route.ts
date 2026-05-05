import { NextRequest, NextResponse } from "next/server";
import { tradeRepo, leaderboardRepo } from "@/infrastructure/container";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tradeId = Number(params.id);
    const { action, sessionId } = await request.json();

    if (!sessionId || !["accept", "reject", "cancel"].includes(action)) {
      return NextResponse.json({ error: "参数错误" }, { status: 400 });
    }

    const trade = await tradeRepo.findById(tradeId);
    if (!trade) {
      return NextResponse.json({ error: "交易不存在" }, { status: 404 });
    }

    if (trade.status !== "pending") {
      return NextResponse.json({ error: "交易已处理" }, { status: 400 });
    }

    if (action === "cancel") {
      if (trade.senderId !== sessionId) {
        return NextResponse.json({ error: "只有发起者可以取消" }, { status: 403 });
      }
      await tradeRepo.updateStatus(tradeId, "cancelled");
      return NextResponse.json({ success: true });
    }

    if (action === "reject") {
      if (trade.receiverId !== sessionId) {
        return NextResponse.json({ error: "只有接收者可以拒绝" }, { status: 403 });
      }
      await tradeRepo.updateStatus(tradeId, "rejected");
      return NextResponse.json({ success: true });
    }

    // Accept
    if (trade.receiverId !== sessionId) {
      return NextResponse.json({ error: "只有接收者可以接受" }, { status: 403 });
    }

    await tradeRepo.swapAchievements(tradeId);
    await tradeRepo.updateStatus(tradeId, "accepted");

    // Refresh both users' leaderboards
    await Promise.all([
      leaderboardRepo.refresh(trade.senderId),
      leaderboardRepo.refresh(trade.receiverId),
    ]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Trade action error:", error);
    return NextResponse.json({ error: "操作失败" }, { status: 500 });
  }
}
