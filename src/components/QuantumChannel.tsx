"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getQuantumChannels,
  getQuantumMessages,
  sendQuantumMessage,
  QuantumChannel as QuantumChannelType,
  QuantumMessage,
} from "@/lib/api";
import { getSessionId } from "@/lib/session";

interface QuantumChannelProps {
  channelId?: number;
  onBack?: () => void;
}

function ChatView({ channelId, onBack }: { channelId: number; onBack?: () => void }) {
  const [messages, setMessages] = useState<(QuantumMessage & { senderNickname: string })[]>([]);
  const [partnerNickname, setPartnerNickname] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionId = getSessionId();

  const fetchMessages = async () => {
    try {
      const data = await getQuantumMessages(channelId, sessionId);
      setMessages(data.messages);
      setPartnerNickname(data.partnerNickname);
    } catch {} finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000); // Poll every 3s
    return () => clearInterval(interval);
  }, [channelId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    try {
      await sendQuantumMessage(channelId, sessionId, input.trim());
      setInput("");
      fetchMessages();
    } catch {}
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xs font-mono text-cyber-cyan animate-pulse">建立量子连接中...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[500px]">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-cyber-border">
        {onBack && (
          <button onClick={onBack} className="text-xs font-mono text-zinc-500 hover:text-zinc-300">
            ← 返回
          </button>
        )}
        <div className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse" />
        <div>
          <p className="text-sm font-mono text-zinc-200">{partnerNickname}</p>
          <p className="text-[10px] text-zinc-600">量子纠缠频道 · 24小时后断开</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <div className="text-center py-4">
          <p className="text-[10px] font-mono text-zinc-700">
            ─── 量子纠缠已建立 · 信号传输加密 ───
          </p>
        </div>
        {messages.map((msg) => {
          const isMine = msg.senderId === sessionId;
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${isMine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-3 py-2 ${
                  isMine
                    ? "bg-cyan-900/30 border border-cyan-800/30"
                    : "bg-purple-900/20 border border-purple-800/30"
                }`}
              >
                <p className="text-xs text-zinc-300">{msg.message}</p>
                <p className="text-[10px] text-zinc-600 mt-1">
                  {isMine ? "你" : msg.senderNickname} ·{" "}
                  {new Date(msg.createdAt).toLocaleTimeString("zh-CN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </motion.div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-cyber-border">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="输入量子消息..."
            maxLength={200}
            className="flex-1 bg-cyber-bg border border-cyber-border rounded px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-cyber-cyan/50"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="px-4 py-2 bg-cyan-900/30 border border-cyan-800/30 rounded text-xs font-mono text-cyber-cyan hover:bg-cyan-900/50 transition-colors disabled:opacity-50"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
}

export default function QuantumChannelUI() {
  const [channels, setChannels] = useState<QuantumChannelType[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const sessionId = getSessionId();

  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const data = await getQuantumChannels(sessionId);
        setChannels(data.channels);
      } catch {} finally {
        setLoading(false);
      }
    };
    fetchChannels();
    const interval = setInterval(fetchChannels, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xs font-mono text-zinc-500">扫描量子信号...</div>
      </div>
    );
  }

  if (selectedChannel) {
    return (
      <ChatView
        channelId={selectedChannel}
        onBack={() => setSelectedChannel(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {channels.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">🔮</div>
          <p className="text-sm text-zinc-400">暂无活跃的量子纠缠频道</p>
          <p className="text-xs text-zinc-600 mt-1">
            当你与其他行者锻造出相似成就时，量子纠缠将自动建立
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {channels.map((ch) => (
            <motion.button
              key={ch.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedChannel(ch.id)}
              className="w-full text-left bg-cyber-card border border-cyber-border rounded-lg p-4 hover:border-cyber-cyan/30 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse" />
                  <div>
                    <p className="text-sm font-mono text-zinc-200">{ch.partnerNickname}</p>
                    <p className="text-[10px] text-zinc-600">
                      关键词匹配: {ch.matchedKeywords.map((k) => `#${k}`).join(" ")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-mono text-zinc-600">
                    剩余 {Math.max(0, Math.floor((new Date(ch.expiresAt).getTime() - Date.now()) / 3600000))}h
                  </p>
                  <p className="text-[10px] text-zinc-700">量子纠缠</p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
