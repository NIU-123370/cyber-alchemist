import { NextRequest, NextResponse } from "next/server";
import { forgeAchievementUseCase } from "@/infrastructure/container";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, eventType, source, details } = await request.json();
    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    // Map external events to achievement input
    const eventMap: Record<string, string> = {
      github_push: "提交了代码到仓库",
      github_commit: `提交了代码: ${details?.message || ""}`,
      github_pr: `创建了Pull Request: ${details?.message || ""}`,
      github_pr_merged: `合并了Pull Request: ${details?.message || ""}`,
      github_issue: `创建了Issue: ${details?.message || ""}`,
      feishu_edit: `编辑了飞书文档: ${details?.title || ""}`,
      feishu_create: `创建了飞书文档: ${details?.title || ""}`,
      feishu_comment: `评论了飞书文档: ${details?.title || ""}`,
      feishu_save: `保存了飞书文档: ${details?.title || ""}`,
    };

    const eventKey = `${source}_${eventType}`;
    const inputText = `[义体监测] ${eventMap[eventKey] || `${source}活动: ${eventType}`}`;

    // Use the forge pipeline to generate an achievement
    const result = await forgeAchievementUseCase.execute({
      sessionId,
      text: inputText,
    });

    return NextResponse.json({
      success: true,
      achievement: {
        id: result.id,
        name: result.name,
        rarity: result.rarity,
        comment: result.comment,
      },
    });
  } catch (error: any) {
    console.error("Extension API error:", error);
    return NextResponse.json({ error: error.message || "处理失败" }, { status: 500 });
  }
}
