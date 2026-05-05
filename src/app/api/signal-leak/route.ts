import { NextRequest, NextResponse } from "next/server";
import { signalLeakRepo, achievementRepo } from "@/infrastructure/container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    const leaks = await signalLeakRepo.findPendingByUser(sessionId);
    return NextResponse.json({ leaks });
  } catch (error: any) {
    console.error("Signal leak GET error:", error);
    return NextResponse.json({ error: error.message || "获取信号泄露失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { sessionId, leakId } = await request.json();
    if (!sessionId || !leakId) {
      return NextResponse.json({ error: "缺少参数" }, { status: 400 });
    }

    // Verify the leak exists and belongs to this user
    const leak = await signalLeakRepo.findById(leakId);
    if (!leak) {
      return NextResponse.json({ error: "信号不存在" }, { status: 404 });
    }
    if (leak.interceptedBy !== sessionId) {
      return NextResponse.json({ error: "无权解码此信号" }, { status: 403 });
    }
    if (leak.decoded) {
      return NextResponse.json({ error: "此信号已解码" }, { status: 400 });
    }

    // Mark as decoded
    await signalLeakRepo.markDecoded(leakId, sessionId);

    // Get the achievement details
    const achievement = await achievementRepo.findById(leak.achievementId);

    return NextResponse.json({
      success: true,
      achievement: achievement
        ? {
            id: achievement.id,
            name: achievement.name,
            rarity: achievement.rarity,
            comment: achievement.comment,
            category: achievement.category,
          }
        : null,
    });
  } catch (error: any) {
    console.error("Signal leak POST error:", error);
    return NextResponse.json({ error: error.message || "解码失败" }, { status: 500 });
  }
}
