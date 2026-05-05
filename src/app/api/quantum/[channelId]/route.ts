import { NextRequest, NextResponse } from "next/server";
import { quantumChannelRepo } from "@/infrastructure/container";
import { QUANTUM_CONFIG } from "@/domain/entities/QuantumChannel";

export async function GET(
  request: NextRequest,
  { params }: { params: { channelId: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    const channelId = parseInt(params.channelId);
    const channel = await quantumChannelRepo.findById(channelId);
    if (!channel) {
      return NextResponse.json({ error: "频道不存在" }, { status: 404 });
    }

    // Verify user is part of this channel
    if (channel.sessionA !== sessionId && channel.sessionB !== sessionId) {
      return NextResponse.json({ error: "无权访问此频道" }, { status: 403 });
    }

    // Check if expired
    if (channel.expiresAt < new Date()) {
      return NextResponse.json({ error: "频道已过期" }, { status: 410 });
    }

    const messages = await quantumChannelRepo.getMessages(channelId);
    const partnerSessionId = channel.sessionA === sessionId ? channel.sessionB : channel.sessionA;
    const partnerNickname = messages.length > 0
      ? messages.find((m) => m.senderId !== sessionId)?.senderNickname || "未知行者"
      : "未知行者";

    return NextResponse.json({ messages, partnerNickname });
  } catch (error: any) {
    console.error("Quantum messages GET error:", error);
    return NextResponse.json({ error: error.message || "获取消息失败" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { channelId: string } }
) {
  try {
    const { sessionId, message } = await request.json();
    if (!sessionId || !message) {
      return NextResponse.json({ error: "缺少参数" }, { status: 400 });
    }
    if (message.length > QUANTUM_CONFIG.MAX_MESSAGE_LENGTH) {
      return NextResponse.json({ error: `消息不能超过${QUANTUM_CONFIG.MAX_MESSAGE_LENGTH}字` }, { status: 400 });
    }

    const channelId = parseInt(params.channelId);
    const channel = await quantumChannelRepo.findById(channelId);
    if (!channel) {
      return NextResponse.json({ error: "频道不存在" }, { status: 404 });
    }
    if (channel.sessionA !== sessionId && channel.sessionB !== sessionId) {
      return NextResponse.json({ error: "无权发送消息" }, { status: 403 });
    }
    if (channel.expiresAt < new Date()) {
      return NextResponse.json({ error: "频道已过期" }, { status: 410 });
    }

    await quantumChannelRepo.addMessage(channelId, sessionId, message);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Quantum message POST error:", error);
    return NextResponse.json({ error: error.message || "发送失败" }, { status: 500 });
  }
}
