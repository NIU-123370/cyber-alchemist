import { NextRequest, NextResponse } from "next/server";
import { followRepo } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    const { followerId, followingId } = await request.json();

    if (!followerId || !followingId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    if (followerId === followingId) {
      return NextResponse.json({ error: "不能关注自己" }, { status: 400 });
    }

    await followRepo.follow(followerId, followingId);
    const status = await followRepo.getStatus(followerId, followingId);

    return NextResponse.json({
      success: true,
      isMutual: status.isMutual,
    });
  } catch (error: any) {
    console.error("Follow error:", error);
    return NextResponse.json(
      { error: error.message || "关注失败" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { followerId, followingId } = await request.json();

    if (!followerId || !followingId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    await followRepo.unfollow(followerId, followingId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Unfollow error:", error);
    return NextResponse.json(
      { error: error.message || "取关失败" },
      { status: 500 }
    );
  }
}
