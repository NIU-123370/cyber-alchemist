import { Trade, TradeWithDetails, TradeStatus } from "../../domain/entities/Trade";
import { ITradeRepository } from "../../domain/ports/ITradeRepository";
import { query } from "@/lib/db";

export class TradeRepository implements ITradeRepository {
  async findById(id: number): Promise<Trade | null> {
    const result = await query("SELECT * FROM trades WHERE id = $1", [id]);
    if (result.rows.length === 0) return null;
    return this.toEntity(result.rows[0]);
  }

  async findByUser(sessionId: string, type: "sent" | "received" | "all"): Promise<TradeWithDetails[]> {
    let whereClause = "";
    const params: any[] = [sessionId];

    if (type === "sent") whereClause = "WHERE t.sender_id = $1";
    else if (type === "received") whereClause = "WHERE t.receiver_id = $1";
    else whereClause = "WHERE t.sender_id = $1 OR t.receiver_id = $1";

    const result = await query(
      `SELECT t.*,
        s1.nickname as sender_nickname, s2.nickname as receiver_nickname,
        a1.name as offered_name, a1.rarity as offered_rarity,
        a2.name as requested_name, a2.rarity as requested_rarity
       FROM trades t
       JOIN sessions s1 ON t.sender_id = s1.id
       JOIN sessions s2 ON t.receiver_id = s2.id
       JOIN achievements a1 ON t.offered_achievement_id = a1.id
       LEFT JOIN achievements a2 ON t.requested_achievement_id = a2.id
       ${whereClause}
       ORDER BY t.created_at DESC LIMIT 50`,
      params
    );

    return result.rows.map((r: any) => ({
      ...this.toEntity(r),
      senderNickname: r.sender_nickname,
      receiverNickname: r.receiver_nickname,
      offeredName: r.offered_name,
      offeredRarity: r.offered_rarity,
      requestedName: r.requested_name,
      requestedRarity: r.requested_rarity,
    }));
  }

  async create(trade: Omit<Trade, "id" | "status" | "createdAt">): Promise<Trade> {
    const result = await query(
      `INSERT INTO trades (sender_id, receiver_id, offered_achievement_id, requested_achievement_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [trade.senderId, trade.receiverId, trade.offeredAchievementId, trade.requestedAchievementId]
    );
    return this.toEntity(result.rows[0]);
  }

  async updateStatus(id: number, status: TradeStatus): Promise<void> {
    await query("UPDATE trades SET status = $1 WHERE id = $2", [status, id]);
  }

  async swapAchievements(tradeId: number): Promise<void> {
    const trade = await this.findById(tradeId);
    if (!trade) throw new Error("Trade not found");

    await query("UPDATE achievements SET session_id = $1 WHERE id = $2", [trade.receiverId, trade.offeredAchievementId]);
    if (trade.requestedAchievementId) {
      await query("UPDATE achievements SET session_id = $1 WHERE id = $2", [trade.senderId, trade.requestedAchievementId]);
    }
  }

  private toEntity(row: any): Trade {
    return {
      id: row.id,
      senderId: row.sender_id,
      receiverId: row.receiver_id,
      offeredAchievementId: row.offered_achievement_id,
      requestedAchievementId: row.requested_achievement_id,
      status: row.status,
      createdAt: new Date(row.created_at),
    };
  }
}
