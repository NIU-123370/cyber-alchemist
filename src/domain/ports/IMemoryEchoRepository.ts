import { MemoryEcho } from "../entities/MemoryEcho";

export interface IMemoryEchoRepository {
  findBySessionAndCategory(sessionId: string, category: string): Promise<MemoryEcho | null>;
  findBySession(sessionId: string): Promise<MemoryEcho[]>;
  save(echo: Omit<MemoryEcho, "id" | "createdAt">): Promise<MemoryEcho>;
  updateChoice(echoId: number, choiceMade: string, rewardTitle: string, rewardBackground: string): Promise<void>;
  countByCategory(sessionId: string): Promise<Record<string, number>>;
}
