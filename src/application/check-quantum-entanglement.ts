import { IQuantumChannelRepository } from "@/domain/ports/IQuantumChannelRepository";
import { Achievement } from "@/domain/entities/Achievement";
import { QUANTUM_CONFIG } from "@/domain/entities/QuantumChannel";

export class CheckQuantumEntanglementUseCase {
  constructor(private quantumRepo: IQuantumChannelRepository) {}

  async execute(achievement: Achievement): Promise<{ entangled: boolean; channelId?: number; partnerNickname?: string }> {
    // Don't entangle on virus achievements
    if (achievement.isVirus) return { entangled: false };

    // Check if there's already an active channel with any user
    // Get today's achievements from other users
    const todayAchievements = await this.quantumRepo.findTodayAchievementsForKeywordMatch(achievement.sessionId);

    if (todayAchievements.length === 0) return { entangled: false };

    // Find the best keyword match
    let bestMatch: { sessionId: string; keywords: string[]; overlap: string[] } | null = null;

    for (const other of todayAchievements) {
      const overlap = this.findKeywordOverlap(achievement.keywords, other.keywords);
      if (overlap.length >= QUANTUM_CONFIG.MIN_MATCHED_KEYWORDS) {
        if (!bestMatch || overlap.length > bestMatch.overlap.length) {
          bestMatch = { sessionId: other.sessionId, keywords: other.keywords, overlap };
        }
      }
    }

    if (!bestMatch) return { entangled: false };

    // Check if a channel already exists between these users
    const existingChannel = await this.quantumRepo.findActiveBetweenUsers(
      achievement.sessionId,
      bestMatch.sessionId
    );

    if (existingChannel) return { entangled: false, channelId: existingChannel.id };

    // Create a new quantum channel
    const expiresAt = new Date(Date.now() + QUANTUM_CONFIG.CHANNEL_DURATION_HOURS * 60 * 60 * 1000);
    const channel = await this.quantumRepo.create({
      sessionA: achievement.sessionId,
      sessionB: bestMatch.sessionId,
      matchedKeywords: bestMatch.overlap,
      expiresAt,
    });

    return {
      entangled: true,
      channelId: channel.id,
    };
  }

  private findKeywordOverlap(a: string[], b: string[]): string[] {
    const setA = new Set(a.map((k) => k.toLowerCase()));
    const setB = new Set(b.map((k) => k.toLowerCase()));
    const overlap: string[] = [];
    for (const keyword of Array.from(setA)) {
      if (setB.has(keyword)) {
        overlap.push(keyword);
      }
    }
    return overlap;
  }
}
