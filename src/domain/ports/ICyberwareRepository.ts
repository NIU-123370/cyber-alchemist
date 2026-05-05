import { CyberwareSlot, SetBonus, UserSetBonus, EvolutionStreak, SlotName } from "../entities/Cyberware";

export interface ICyberwareRepository {
  getSlots(sessionId: string): Promise<CyberwareSlot[]>;
  equip(sessionId: string, slotName: SlotName, achievementId: number): Promise<CyberwareSlot>;
  unequip(sessionId: string, slotName: SlotName): Promise<void>;
  initializeSlots(sessionId: string): Promise<void>;

  getAllSetBonuses(): Promise<SetBonus[]>;
  getUserActiveBonuses(sessionId: string): Promise<(UserSetBonus & SetBonus)[]>;
  activateBonus(sessionId: string, setBonusId: number): Promise<void>;
  deactivateBonus(sessionId: string, setBonusId: number): Promise<void>;

  getStreak(sessionId: string, category: string): Promise<EvolutionStreak | null>;
  updateStreak(sessionId: string, category: string, forgeDate: Date): Promise<EvolutionStreak>;
  markEvolved(sessionId: string, category: string): Promise<void>;
}
