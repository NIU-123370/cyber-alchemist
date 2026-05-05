import { Achievement, Rarity } from "../domain/entities/Achievement";
import { IAchievementRepository } from "../domain/ports/IAchievementRepository";

export interface GalleryRequest {
  sessionId: string;
  limit?: number;
  offset?: number;
}

export interface GalleryResponse {
  achievements: Achievement[];
  stats: {
    total: number;
    R: number;
    SR: number;
    SSR: number;
    UR: number;
  };
}

export class GetGalleryUseCase {
  constructor(private achievementRepo: IAchievementRepository) {}

  async execute(request: GalleryRequest): Promise<GalleryResponse> {
    const { sessionId, limit = 50, offset = 0 } = request;

    const [achievements, rarityCounts] = await Promise.all([
      this.achievementRepo.findBySession(sessionId, limit, offset),
      this.achievementRepo.countByRarity(sessionId),
    ]);

    return {
      achievements,
      stats: {
        total: Object.values(rarityCounts).reduce((sum, c) => sum + c, 0),
        R: rarityCounts.R || 0,
        SR: rarityCounts.SR || 0,
        SSR: rarityCounts.SSR || 0,
        UR: rarityCounts.UR || 0,
      },
    };
  }
}
