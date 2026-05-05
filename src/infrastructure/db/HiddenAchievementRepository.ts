import { HiddenAchievement, IHiddenAchievementRepository } from "../../domain/ports/IHiddenAchievementRepository";
import { query } from "@/lib/db";

function parseKeywords(raw: any): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return raw.split(",").map((k: string) => k.trim()).filter(Boolean);
    }
  }
  return [];
}

export class HiddenAchievementRepository implements IHiddenAchievementRepository {
  async findByText(text: string): Promise<HiddenAchievement | null> {
    const result = await query("SELECT * FROM hidden_achievements", []);
    for (const hidden of result.rows) {
      const triggerKeywords = parseKeywords(hidden.trigger_keywords);
      const matched = triggerKeywords.filter((kw: string) => text.includes(kw));
      if (matched.length >= 2) {
        return {
          id: hidden.id,
          name: hidden.name,
          comment: hidden.comment,
          rarity: hidden.rarity,
          triggerKeywords,
        };
      }
    }
    return null;
  }
}
