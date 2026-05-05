import { IQuantumChannelRepository } from "@/domain/ports/IQuantumChannelRepository";
import { QuantumChannel, QuantumMessage, QuantumChannelWithPartner } from "@/domain/entities/QuantumChannel";
import { query } from "@/lib/db";

export class QuantumChannelRepository implements IQuantumChannelRepository {
  async findActiveByUser(sessionId: string): Promise<QuantumChannelWithPartner[]> {
    const result = await query(
      `SELECT qc.*,
              CASE WHEN qc.session_a = $1 THEN s_b.nickname ELSE s_a.nickname END as partner_nickname,
              CASE WHEN qc.session_a = $1 THEN qc.session_b ELSE qc.session_a END as partner_session_id
       FROM quantum_channels qc
       JOIN sessions s_a ON qc.session_a = s_a.id
       JOIN sessions s_b ON qc.session_b = s_b.id
       WHERE (qc.session_a = $1 OR qc.session_b = $1) AND qc.expires_at > NOW()
       ORDER BY qc.created_at DESC`,
      [sessionId]
    );
    return result.rows.map((r: any) => ({
      ...this.toEntity(r),
      partnerNickname: r.partner_nickname,
      partnerSessionId: r.partner_session_id,
    }));
  }

  async findActiveBetweenUsers(sessionA: string, sessionB: string): Promise<QuantumChannel | null> {
    const result = await query(
      `SELECT * FROM quantum_channels
       WHERE ((session_a = $1 AND session_b = $2) OR (session_a = $2 AND session_b = $1))
         AND expires_at > NOW()`,
      [sessionA, sessionB]
    );
    return result.rows[0] ? this.toEntity(result.rows[0]) : null;
  }

  async create(channel: Omit<QuantumChannel, "id" | "createdAt">): Promise<QuantumChannel> {
    const result = await query(
      `INSERT INTO quantum_channels (session_a, session_b, matched_keywords, expires_at)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [channel.sessionA, channel.sessionB, JSON.stringify(channel.matchedKeywords), channel.expiresAt]
    );
    return this.toEntity(result.rows[0]);
  }

  async findById(id: number): Promise<QuantumChannel | null> {
    const result = await query("SELECT * FROM quantum_channels WHERE id = $1", [id]);
    return result.rows[0] ? this.toEntity(result.rows[0]) : null;
  }

  async getMessages(channelId: number, limit = 50): Promise<(QuantumMessage & { senderNickname: string })[]> {
    const result = await query(
      `SELECT qm.*, s.nickname as sender_nickname
       FROM quantum_messages qm
       JOIN sessions s ON qm.sender_id = s.id
       WHERE qm.channel_id = $1
       ORDER BY qm.created_at ASC
       LIMIT $2`,
      [channelId, limit]
    );
    return result.rows.map((r: any) => ({
      ...this.messageToEntity(r),
      senderNickname: r.sender_nickname,
    }));
  }

  async addMessage(channelId: number, senderId: string, message: string): Promise<QuantumMessage> {
    const result = await query(
      `INSERT INTO quantum_messages (channel_id, sender_id, message)
       VALUES ($1, $2, $3) RETURNING *`,
      [channelId, senderId, message]
    );
    return this.messageToEntity(result.rows[0]);
  }

  async findTodayAchievementsForKeywordMatch(excludeSessionId: string): Promise<{ sessionId: string; keywords: string[] }[]> {
    const result = await query(
      `SELECT session_id, keywords FROM achievements
       WHERE created_at >= NOW() - INTERVAL '24 hours'
         AND session_id != $1
         AND is_virus = false
       ORDER BY created_at DESC
       LIMIT 100`,
      [excludeSessionId]
    );
    return result.rows.map((r: any) => ({
      sessionId: r.session_id,
      keywords: this.parseKeywords(r.keywords),
    }));
  }

  async cleanupExpired(): Promise<void> {
    await query("DELETE FROM quantum_channels WHERE expires_at < NOW()");
  }

  private parseKeywords(raw: any): string[] {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return raw.split(",").map((k: string) => k.trim()).filter(Boolean);
      }
    }
    return [];
  }

  private toEntity(row: any): QuantumChannel {
    return {
      id: row.id,
      sessionA: row.session_a,
      sessionB: row.session_b,
      matchedKeywords: this.parseKeywords(row.matched_keywords),
      expiresAt: new Date(row.expires_at),
      createdAt: new Date(row.created_at),
    };
  }

  private messageToEntity(row: any): QuantumMessage {
    return {
      id: row.id,
      channelId: row.channel_id,
      senderId: row.sender_id,
      message: row.message,
      createdAt: new Date(row.created_at),
    };
  }
}
