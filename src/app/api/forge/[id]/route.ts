import { NextRequest, NextResponse } from "next/server";
import { achievementRepo } from "@/infrastructure/container";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const achievement = await achievementRepo.findById(Number(params.id));

  if (!achievement) {
    return NextResponse.json({ error: "成就不存在" }, { status: 404 });
  }

  return NextResponse.json(achievement);
}
