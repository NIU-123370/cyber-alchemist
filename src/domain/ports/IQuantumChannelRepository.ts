import { QuantumChannel, QuantumMessage, QuantumChannelWithPartner } from "../entities/QuantumChannel";

export interface IQuantumChannelRepository {
  findActiveByUser(sessionId: string): Promise<QuantumChannelWithPartner[]>;
  findActiveBetweenUsers(sessionA: string, sessionB: string): Promise<QuantumChannel | null>;
  create(channel: Omit<QuantumChannel, "id" | "createdAt">): Promise<QuantumChannel>;
  findById(id: number): Promise<QuantumChannel | null>;
  getMessages(channelId: number, limit?: number): Promise<(QuantumMessage & { senderNickname: string })[]>;
  addMessage(channelId: number, senderId: string, message: string): Promise<QuantumMessage>;
  findTodayAchievementsForKeywordMatch(excludeSessionId: string): Promise<{ sessionId: string; keywords: string[] }[]>;
  cleanupExpired(): Promise<void>;
}
