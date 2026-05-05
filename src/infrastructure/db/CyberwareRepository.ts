import { CyberwareSlot, SetBonus, UserSetBonus, EvolutionStreak, SlotName } from "../../domain/entities/Cyberware";
import { ICyberwareRepository } from "../../domain/ports/ICyberwareRepository";
import { query } from "@/lib/db";

export class CyberwareRepository implements ICyberwareRepository {
  async getSlots(sessionId: string): Promise<CyberwareSlot[]> {
    const result = await query(
      "SELECT * FROM cyberware_slots WHERE session_id = $1 ORDER BY slot_name",
      [sessionId]
    );
    return result.rows.map((r: any) => this.toSlotEntity(r));
  }

  async equip(sessionId: string, slotName: SlotName, achievementId: number): Promise<CyberwareSlot> {
    const result = await query(
      `INSERT INTO cyberware_slots (session_id, slot_name, equipped_achievement_id, equipped_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (session_id, slot_name)
       DO UPDATE SET equipped_achievement_id = $3, equipped_at = NOW()
       RETURNING *`,
      [sessionId, slotName, achievementId]
    );
    return this.toSlotEntity(result.rows[0]);
  }

  async unequip(sessionId: string, slotName: SlotName): Promise<void> {
    await query(
      "UPDATE cyberware_slots SET equipped_achievement_id = NULL, equipped_at = NULL WHERE session_id = $1 AND slot_name = $2",
      [sessionId, slotName]
    );
  }

  async initializeSlots(sessionId: string): Promise<void> {
    const slots: SlotName[] = ["brain", "eyes", "heart", "spine", "arms"];
    for (const slot of slots) {
      await query(
        `INSERT INTO cyberware_slots (session_id, slot_name)
         VALUES ($1, $2)
         ON CONFLICT (session_id, slot_name) DO NOTHING`,
        [sessionId, slot]
      );
    }
  }

  async getAllSetBonuses(): Promise<SetBonus[]> {
    const result = await query("SELECT * FROM set_bonuses ORDER BY id");
    return result.rows.map((r: any) => this.toSetBonusEntity(r));
  }

  async getUserActiveBonuses(sessionId: string): Promise<(UserSetBonus & SetBonus)[]> {
    const result = await query(
      `SELECT usb.*, sb.name, sb.description, sb.required_slots, sb.required_categories,
              sb.min_achievements, sb.glow_effect, sb.bonus_rarity
       FROM user_set_bonuses usb
       JOIN set_bonuses sb ON usb.set_bonus_id = sb.id
       WHERE usb.session_id = $1`,
      [sessionId]
    );
    return result.rows.map((r: any) => ({
      ...this.toUserSetBonusEntity(r),
      ...this.toSetBonusEntity(r),
    }));
  }

  async activateBonus(sessionId: string, setBonusId: number): Promise<void> {
    await query(
      `INSERT INTO user_set_bonuses (session_id, set_bonus_id)
       VALUES ($1, $2)
       ON CONFLICT (session_id, set_bonus_id) DO NOTHING`,
      [sessionId, setBonusId]
    );
  }

  async deactivateBonus(sessionId: string, setBonusId: number): Promise<void> {
    await query(
      "DELETE FROM user_set_bonuses WHERE session_id = $1 AND set_bonus_id = $2",
      [sessionId, setBonusId]
    );
  }

  async getStreak(sessionId: string, category: string): Promise<EvolutionStreak | null> {
    const result = await query(
      "SELECT * FROM evolution_streaks WHERE session_id = $1 AND category = $2",
      [sessionId, category]
    );
    if (result.rows.length === 0) return null;
    return this.toStreakEntity(result.rows[0]);
  }

  async updateStreak(sessionId: string, category: string, forgeDate: Date): Promise<EvolutionStreak> {
    const dateStr = forgeDate.toISOString().split("T")[0];
    const existing = await this.getStreak(sessionId, category);

    if (existing) {
      const lastDate = existing.lastForgeDate.toISOString().split("T")[0];
      if (lastDate === dateStr) {
        return existing;
      }

      const yesterday = new Date(forgeDate);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      if (lastDate === yesterdayStr) {
        const result = await query(
          `UPDATE evolution_streaks
           SET consecutive_days = consecutive_days + 1, last_forge_date = $3, updated_at = NOW()
           WHERE session_id = $1 AND category = $2
           RETURNING *`,
          [sessionId, category, dateStr]
        );
        return this.toStreakEntity(result.rows[0]);
      } else {
        const result = await query(
          `UPDATE evolution_streaks
           SET consecutive_days = 1, last_forge_date = $3, evolved = FALSE, updated_at = NOW()
           WHERE session_id = $1 AND category = $2
           RETURNING *`,
          [sessionId, category, dateStr]
        );
        return this.toStreakEntity(result.rows[0]);
      }
    } else {
      const result = await query(
        `INSERT INTO evolution_streaks (session_id, category, consecutive_days, last_forge_date)
         VALUES ($1, $2, 1, $3)
         RETURNING *`,
        [sessionId, category, dateStr]
      );
      return this.toStreakEntity(result.rows[0]);
    }
  }

  async markEvolved(sessionId: string, category: string): Promise<void> {
    await query(
      "UPDATE evolution_streaks SET evolved = TRUE, updated_at = NOW() WHERE session_id = $1 AND category = $2",
      [sessionId, category]
    );
  }

  private toSlotEntity(row: any): CyberwareSlot {
    return {
      id: row.id,
      sessionId: row.session_id,
      slotName: row.slot_name,
      equippedAchievementId: row.equipped_achievement_id,
      equippedAt: row.equipped_at ? new Date(row.equipped_at) : null,
      createdAt: new Date(row.created_at),
    };
  }

  private toSetBonusEntity(row: any): SetBonus {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      requiredSlots: typeof row.required_slots === "string" ? JSON.parse(row.required_slots) : row.required_slots,
      requiredCategories: typeof row.required_categories === "string" ? JSON.parse(row.required_categories) : row.required_categories,
      minAchievements: row.min_achievements,
      glowEffect: row.glow_effect,
      bonusRarity: row.bonus_rarity,
    };
  }

  private toUserSetBonusEntity(row: any): UserSetBonus {
    return {
      id: row.id,
      sessionId: row.session_id,
      setBonusId: row.set_bonus_id,
      activatedAt: new Date(row.activated_at),
    };
  }

  private toStreakEntity(row: any): EvolutionStreak {
    return {
      id: row.id,
      sessionId: row.session_id,
      category: row.category,
      consecutiveDays: row.consecutive_days,
      lastForgeDate: new Date(row.last_forge_date),
      evolved: row.evolved || false,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
