export interface QuantumChannel {
  id: number;
  sessionA: string;
  sessionB: string;
  matchedKeywords: string[];
  expiresAt: Date;
  createdAt: Date;
}

export interface QuantumMessage {
  id: number;
  channelId: number;
  senderId: string;
  message: string;
  createdAt: Date;
}

export interface QuantumChannelWithPartner extends QuantumChannel {
  partnerNickname: string;
  partnerSessionId: string;
}

export const QUANTUM_CONFIG = {
  CHANNEL_DURATION_HOURS: 24,
  MIN_MATCHED_KEYWORDS: 2,   // Minimum keyword overlap to trigger entanglement
  MAX_MESSAGE_LENGTH: 200,
  MATCH_WINDOW_HOURS: 24,    // Check achievements from last 24 hours
};
