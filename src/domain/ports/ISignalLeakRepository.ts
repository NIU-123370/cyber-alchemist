import { SignalLeak, SignalLeakWithDetails } from "../entities/SignalLeak";

export interface ISignalLeakRepository {
  findById(id: number): Promise<SignalLeak | null>;
  findPendingByUser(sessionId: string): Promise<SignalLeakWithDetails[]>;
  countPendingByUser(sessionId: string): Promise<number>;
  create(leak: Omit<SignalLeak, "id" | "createdAt">): Promise<SignalLeak>;
  markDecoded(id: number, interceptedBy: string): Promise<void>;
  findRandomUnintercepted(excludeSessionId: string): Promise<SignalLeak | null>;
}
