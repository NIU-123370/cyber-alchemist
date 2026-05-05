import { CyberpsychosisState } from "../entities/Cyberpsychosis";

export interface ICyberpsychosisRepository {
  findBySession(sessionId: string): Promise<CyberpsychosisState | null>;
  upsert(state: Omit<CyberpsychosisState, "id" | "createdAt" | "updatedAt">): Promise<CyberpsychosisState>;
  incrementRecovery(sessionId: string): Promise<void>;
}
