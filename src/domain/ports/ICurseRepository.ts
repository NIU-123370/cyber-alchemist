import { VirusAchievement, CurseState } from "../entities/Curse";

export interface ICurseRepository {
  findActiveVirus(sessionId: string): Promise<VirusAchievement | null>;
  findAllViruses(sessionId: string): Promise<VirusAchievement[]>;
  saveVirus(virus: Omit<VirusAchievement, "id" | "createdAt">): Promise<VirusAchievement>;
  cureVirus(virusId: number, curedBySessionId: string): Promise<void>;
  getCurseState(sessionId: string): Promise<CurseState>;
  applyCurse(sessionId: string, curseText: string, duration: number): Promise<void>;
  decrementCurse(sessionId: string): Promise<void>;
  clearCurse(sessionId: string): Promise<void>;
}
