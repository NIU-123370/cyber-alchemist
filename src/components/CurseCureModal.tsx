"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getSessionId } from "@/lib/session";

interface CurseState {
  activeCurse: string | null;
  curseRemainingForges: number;
  viruses: {
    id: number;
    curseText: string;
    curseDuration: number;
    cured: boolean;
  }[];
}

interface Friend {
  sessionId: string;
  nickname: string;
  avatarSeed: string;
}

export default function CurseCureModal({
  curseState,
  onClose,
  onCured,
}: {
  curseState: CurseState;
  onClose: () => void;
  onCured: () => void;
}) {
  const [method, setMethod] = useState<"friend" | "emotion_points" | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fetchingFriends, setFetchingFriends] = useState(false);

  useEffect(() => {
    if (method === "friend") {
      fetchFriends();
    }
  }, [method]);

  const fetchFriends = async () => {
    setFetchingFriends(true);
    try {
      const sessionId = getSessionId();
      const res = await fetch(`/api/follow/list?sessionId=${sessionId}&type=followers&limit=50`);
      if (res.ok) {
        const data = await res.json();
        setFriends(data.users || []);
      }
    } catch (err) {
      console.error("Failed to fetch friends:", err);
    } finally {
      setFetchingFriends(false);
    }
  };

  const handleCureByFriend = async (friendSessionId: string) => {
    setLoading(true);
    setError("");
    try {
      const sessionId = getSessionId();
      const res = await fetch("/api/curse/cure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, method: "friend", friendSessionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onCured();
    } catch (err: any) {
      setError(err.message || "杀毒失败");
    } finally {
      setLoading(false);
    }
  };

  const handleCureByPoints = async () => {
    setLoading(true);
    setError("");
    try {
      const sessionId = getSessionId();
      const res = await fetch("/api/curse/cure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, method: "emotion_points" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onCured();
    } catch (err: any) {
      setError(err.message || "杀毒失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md p-6 rounded-2xl bg-cyber-bg border border-red-800/50"
      >
        <h3 className="text-lg font-mono font-bold text-center mb-2 text-red-400">赛博杀毒</h3>
        <p className="text-xs text-zinc-500 text-center mb-6">
          病毒正在污染你的炼金数据流，选择一种方式清除它
        </p>

        {!method ? (
          <div className="space-y-3">
            <button
              onClick={() => setMethod("friend")}
              className="w-full p-4 rounded-xl border border-zinc-700 bg-zinc-900/50 hover:border-cyan-700 hover:bg-cyan-950/20 transition-all text-left"
            >
              <p className="text-sm font-mono text-zinc-200">请求好友杀毒</p>
              <p className="text-xs text-zinc-600 mt-1">需要一位关注你的好友来执行远程杀毒</p>
            </button>
            <button
              onClick={() => setMethod("emotion_points")}
              className="w-full p-4 rounded-xl border border-zinc-700 bg-zinc-900/50 hover:border-purple-700 hover:bg-purple-950/20 transition-all text-left"
            >
              <p className="text-sm font-mono text-zinc-200">消耗情绪积分杀毒</p>
              <p className="text-xs text-zinc-600 mt-1">消耗 50 情绪积分进行格式化</p>
            </button>
          </div>
        ) : method === "friend" ? (
          <div className="space-y-3">
            <p className="text-xs text-zinc-500 mb-2">选择一位关注你的好友：</p>
            {fetchingFriends ? (
              <p className="text-xs text-zinc-600 text-center py-4">加载好友列表...</p>
            ) : friends.length === 0 ? (
              <p className="text-xs text-zinc-600 text-center py-4">没有可用的好友（需要对方关注你）</p>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-2">
                {friends.map((friend) => (
                  <button
                    key={friend.sessionId}
                    onClick={() => handleCureByFriend(friend.sessionId)}
                    disabled={loading}
                    className="w-full p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 hover:border-zinc-600 transition-all text-left flex items-center gap-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-cyan-600 flex items-center justify-center text-xs">
                      {friend.nickname[0]}
                    </div>
                    <span className="text-sm text-zinc-300">{friend.nickname}</span>
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => setMethod(null)}
              className="w-full text-xs text-zinc-600 hover:text-zinc-400 font-mono py-2"
            >
              返回
            </button>
          </div>
        ) : (
          <div className="space-y-4 text-center">
            <p className="text-sm text-zinc-400">消耗 50 情绪积分进行格式化杀毒</p>
            <button
              onClick={handleCureByPoints}
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white text-sm font-mono transition-all disabled:opacity-50"
            >
              {loading ? "杀毒中..." : "确认格式化"}
            </button>
            <button
              onClick={() => setMethod(null)}
              className="block w-full text-xs text-zinc-600 hover:text-zinc-400 font-mono py-2"
            >
              返回
            </button>
          </div>
        )}

        {error && (
          <p className="text-xs text-red-400 text-center mt-4">{error}</p>
        )}
      </motion.div>
    </motion.div>
  );
}
