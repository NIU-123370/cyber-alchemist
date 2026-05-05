export class BadgeIndex {
  private readonly value: number;

  constructor(value: number) {
    if (value < 0 || value > 4) {
      throw new Error("Badge index must be between 0 and 4");
    }
    this.value = value;
  }

  static random(): BadgeIndex {
    return new BadgeIndex(Math.floor(Math.random() * 5));
  }

  toNumber(): number {
    return this.value;
  }
}
