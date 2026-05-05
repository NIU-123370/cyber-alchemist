import { NextRequest, NextResponse } from "next/server";
import { cyberwareRepo, equipCyberwareUseCase, unequipCyberwareUseCase, achievementRepo } from "@/infrastructure/container";
import { SlotName } from "@/domain/entities/Cyberware";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "缺少 sessionId" }, { status: 400 });
    }

    await cyberwareRepo.initializeSlots(sessionId);
    const slots = await cyberwareRepo.getSlots(sessionId);
    const activeBonuses = await cyberwareRepo.getUserActiveBonuses(sessionId);
    const allBonuses = await cyberwareRepo.getAllSetBonuses();

    const slotsWithAchievements = await Promise.all(
      slots.map(async (slot) => {
        if (slot.equippedAchievementId) {
          const achievement = await achievementRepo.findById(slot.equippedAchievementId);
          return {
            ...slot,
            equippedAt: slot.equippedAt?.toISOString() || null,
            createdAt: slot.createdAt.toISOString(),
            achievement: achievement ? {
              id: achievement.id,
              name: achievement.name,
              rarity: achievement.rarity,
              comment: achievement.comment,
              category: achievement.category,
            } : null,
          };
        }
        return {
          ...slot,
          equippedAt: slot.equippedAt?.toISOString() || null,
          createdAt: slot.createdAt.toISOString(),
          achievement: null,
        };
      })
    );

    return NextResponse.json({
      slots: slotsWithAchievements,
      activeBonuses: activeBonuses.map(b => ({
        id: b.id,
        name: b.name,
        description: b.description,
        glowEffect: b.glowEffect,
        bonusRarity: b.bonusRarity,
        activatedAt: b.activatedAt.toISOString(),
      })),
      allBonuses: allBonuses.map(b => ({
        id: b.id,
        name: b.name,
        description: b.description,
        requiredSlots: b.requiredSlots,
        requiredCategories: b.requiredCategories,
        glowEffect: b.glowEffect,
        bonusRarity: b.bonusRarity,
      })),
    });
  } catch (error: any) {
    console.error("Cyberware GET error:", error);
    return NextResponse.json({ error: error.message || "获取义体数据失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { sessionId, slotName, achievementId } = await request.json();
    if (!sessionId || !slotName || !achievementId) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const result = await equipCyberwareUseCase.execute({
      sessionId,
      slotName: slotName as SlotName,
      achievementId,
    });

    return NextResponse.json({
      slot: {
        ...result.slot,
        equippedAt: result.slot.equippedAt?.toISOString() || null,
        createdAt: result.slot.createdAt.toISOString(),
      },
      activeBonuses: result.activeBonuses.map(b => ({
        id: b.id,
        name: b.name,
        description: b.description,
        glowEffect: b.glowEffect,
        bonusRarity: b.bonusRarity,
      })),
      newBonusTriggered: result.newBonusTriggered,
    });
  } catch (error: any) {
    console.error("Cyberware POST error:", error);
    return NextResponse.json({ error: error.message || "装备义体失败" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    const slotName = request.nextUrl.searchParams.get("slotName");
    if (!sessionId || !slotName) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    await unequipCyberwareUseCase.execute(sessionId, slotName as SlotName);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Cyberware DELETE error:", error);
    return NextResponse.json({ error: error.message || "卸下义体失败" }, { status: 500 });
  }
}
