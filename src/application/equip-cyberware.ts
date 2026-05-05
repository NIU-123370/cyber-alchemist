import { CyberwareSlot, SetBonus, UserSetBonus, SlotName, ALL_SLOT_NAMES } from "../domain/entities/Cyberware";
import { ICyberwareRepository } from "../domain/ports/ICyberwareRepository";
import { IAchievementRepository } from "../domain/ports/IAchievementRepository";

export interface EquipCyberwareRequest {
  sessionId: string;
  slotName: SlotName;
  achievementId: number;
}

export interface EquipCyberwareResponse {
  slot: CyberwareSlot;
  activeBonuses: (UserSetBonus & SetBonus)[];
  newBonusTriggered: boolean;
}

export class EquipCyberwareUseCase {
  constructor(
    private cyberwareRepo: ICyberwareRepository,
    private achievementRepo: IAchievementRepository
  ) {}

  async execute(request: EquipCyberwareRequest): Promise<EquipCyberwareResponse> {
    const { sessionId, slotName, achievementId } = request;

    if (!ALL_SLOT_NAMES.includes(slotName)) {
      throw new Error("无效的槽位名称");
    }

    const achievement = await this.achievementRepo.findById(achievementId);
    if (!achievement) throw new Error("成就不存在");
    if (achievement.sessionId !== sessionId) throw new Error("无权操作此成就");
    if (achievement.consumedAt) throw new Error("该成就已被消耗");
    if (achievement.isVirus) throw new Error("病毒成就无法装备");

    await this.cyberwareRepo.initializeSlots(sessionId);
    const slot = await this.cyberwareRepo.equip(sessionId, slotName, achievementId);

    const bonusesBefore = await this.cyberwareRepo.getUserActiveBonuses(sessionId);
    const bonusIdsBefore = new Set(bonusesBefore.map(b => b.setBonusId));

    await this.checkAndActivateBonuses(sessionId);

    const bonusesAfter = await this.cyberwareRepo.getUserActiveBonuses(sessionId);
    const bonusIdsAfter = new Set(bonusesAfter.map(b => b.setBonusId));
    const newBonusTriggered = Array.from(bonusIdsAfter).some(id => !bonusIdsBefore.has(id));

    return {
      slot,
      activeBonuses: bonusesAfter,
      newBonusTriggered,
    };
  }

  private async checkAndActivateBonuses(sessionId: string): Promise<void> {
    const slots = await this.cyberwareRepo.getSlots(sessionId);
    const allBonuses = await this.cyberwareRepo.getAllSetBonuses();

    const slotMap: Record<string, number | null> = {};
    for (const slot of slots) {
      slotMap[slot.slotName] = slot.equippedAchievementId;
    }

    for (const bonus of allBonuses) {
      let matches = true;
      const requiredSlots = bonus.requiredSlots;

      for (const [slotName, requiredCategory] of Object.entries(requiredSlots)) {
        const equippedId = slotMap[slotName];
        if (!equippedId) {
          matches = false;
          break;
        }

        if (requiredCategory !== "*") {
          const achievement = await this.achievementRepo.findById(equippedId);
          if (!achievement || achievement.category !== requiredCategory) {
            matches = false;
            break;
          }
        }
      }

      if (matches) {
        await this.cyberwareRepo.activateBonus(sessionId, bonus.id);
      } else {
        await this.cyberwareRepo.deactivateBonus(sessionId, bonus.id);
      }
    }
  }
}

export class UnequipCyberwareUseCase {
  constructor(
    private cyberwareRepo: ICyberwareRepository
  ) {}

  async execute(sessionId: string, slotName: SlotName): Promise<void> {
    if (!ALL_SLOT_NAMES.includes(slotName)) {
      throw new Error("无效的槽位名称");
    }
    await this.cyberwareRepo.unequip(sessionId, slotName);
  }
}
