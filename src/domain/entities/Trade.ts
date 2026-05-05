export type TradeStatus = "pending" | "accepted" | "rejected" | "cancelled";

export interface Trade {
  id: number;
  senderId: string;
  receiverId: string;
  offeredAchievementId: number;
  requestedAchievementId: number | null;
  status: TradeStatus;
  createdAt: Date;
}

export interface TradeWithDetails extends Trade {
  senderNickname: string;
  receiverNickname: string;
  offeredName: string;
  offeredRarity: string;
  requestedName: string | null;
  requestedRarity: string | null;
}
