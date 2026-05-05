import { Trade, TradeWithDetails, TradeStatus } from "../entities/Trade";

export interface ITradeRepository {
  findById(id: number): Promise<Trade | null>;
  findByUser(sessionId: string, type: "sent" | "received" | "all"): Promise<TradeWithDetails[]>;
  create(trade: Omit<Trade, "id" | "status" | "createdAt">): Promise<Trade>;
  updateStatus(id: number, status: TradeStatus): Promise<void>;
  swapAchievements(tradeId: number): Promise<void>;
}
