import { Session, SessionStats } from "../entities/Session";

export interface ISessionRepository {
  findById(id: string): Promise<Session | null>;
  create(session: Pick<Session, "id" | "nickname">): Promise<Session>;
  updateProfile(id: string, nickname: string, avatarSeed?: string): Promise<void>;
  getStats(sessionId: string): Promise<SessionStats>;
  getLastFurnaceTime(sessionId: string): Promise<Date | null>;
  updateLastFurnaceTime(sessionId: string): Promise<void>;
  updateCustomization(sessionId: string, customTitle?: string, customBackground?: string): Promise<void>;
}
