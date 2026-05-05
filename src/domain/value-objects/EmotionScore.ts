export class EmotionScore {
  private readonly score: number;
  private readonly label: string;

  constructor(score: number, label: string) {
    this.score = Math.max(-1, Math.min(1, score));
    this.label = label;
  }

  static neutral(): EmotionScore {
    return new EmotionScore(0, "neutral");
  }

  getScore(): number {
    return this.score;
  }

  getLabel(): string {
    return this.label;
  }

  isPositive(): boolean {
    return this.score > 0.2;
  }

  isNegative(): boolean {
    return this.score < -0.2;
  }
}
