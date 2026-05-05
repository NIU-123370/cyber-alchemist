export interface HiddenAchievement {
  id: number;
  name: string;
  comment: string;
  rarity: string;
  triggerKeywords: string[];
}

export interface IHiddenAchievementRepository {
  findByText(text: string): Promise<HiddenAchievement | null>;
}
