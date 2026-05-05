import { Rarity } from "./Achievement";

export type SlotName = "brain" | "eyes" | "heart" | "spine" | "arms";

export interface CyberwareSlot {
  id: number;
  sessionId: string;
  slotName: SlotName;
  equippedAchievementId: number | null;
  equippedAt: Date | null;
  createdAt: Date;
}

export interface SetBonus {
  id: number;
  name: string;
  description: string;
  requiredSlots: Record<string, string>;
  requiredCategories: string[];
  minAchievements: number;
  glowEffect: string;
  bonusRarity: Rarity;
}

export interface UserSetBonus {
  id: number;
  sessionId: string;
  setBonusId: number;
  activatedAt: Date;
}

export interface EvolutionStreak {
  id: number;
  sessionId: string;
  category: string;
  consecutiveDays: number;
  lastForgeDate: Date;
  evolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const CYBERWARE_SLOT_LABELS: Record<SlotName, string> = {
  brain: "脑",
  eyes: "眼",
  heart: "心",
  spine: "脊",
  arms: "臂",
};

export const CYBERWARE_SLOT_ICONS: Record<SlotName, string> = {
  brain: "🧠",
  eyes: "👁️",
  heart: "❤️",
  spine: "🦴",
  arms: "💪",
};

export const ALL_SLOT_NAMES: SlotName[] = ["brain", "eyes", "heart", "spine", "arms"];

export const EVOLUTION_CONFIG = {
  CONSECUTIVE_DAYS_REQUIRED: 3,
  MAX_EVOLUTION_LEVEL: 3,
};
