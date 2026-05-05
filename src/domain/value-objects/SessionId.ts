export class SessionId {
  private readonly value: string;

  constructor(value: string) {
    if (!value || value.length < 10) {
      throw new Error("Invalid session ID");
    }
    this.value = value;
  }

  toString(): string {
    return this.value;
  }

  equals(other: SessionId): boolean {
    return this.value === other.value;
  }
}
