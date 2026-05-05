"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getSignalLeaks, decodeSignalLeak, SignalLeak } from "@/lib/api";
import { getSessionId } from "@/lib/session";

export default function SignalLeakToast() {
  const [leaks, setLeaks] = useState<SignalLeak[]>([]);
  const [showBanner, setShowBanner] = useState(false);
  const [decoding, setDecoding] = useState<number | null>(null);
  const [decodedAchievement, setDecodedAchievement] = useState<any>(null);

  useEffect(() => {
    const fetchLeaks = async () => {
      try {
        const sessionId = getSessionId();
        const data = await getSignalLeaks(sessionId);
        if (data.leaks.length > 0) {
          setLeaks(data.leaks);
          setShowBanner(true);
        }
      } catch {}
    };

    // Check on mount and every 5 minutes
    fetchLeaks();
    const interval = setInterval(fetchLeaks, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDecode = async (leakId: number) => {
    setDecoding(leakId);
    try {
      const sessionId = getSessionId();
      const result = await decodeSignalLeak(sessionId, leakId);
      if (result.success && result.achievement) {
        setDecodedAchievement(result.achievement);
        setLeaks((prev) => prev.filter((l) => l.id !== leakId));
        if (leaks.length <= 1) {
          setTimeout(() => setShowBanner(false), 3000);
        }
      }
    } catch (err) {
      console.error("Decode failed:", err);
    } finally {
      setDecoding(null);
    }
  };

  if (!showBanner || leaks.length === 0) return null;

  return (
    <>
      {/* Floating banner */}
      <AnimatePresence>
        {showBanner && !decodedAchievement && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed bottom-4 right-4 z-50 max-w-sm"
          >
            <div className="bg-cyber-card border border-cyber-cyan/30 rounded-lg p-4 shadow-lg shadow-cyan-900/20">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full bg-cyber-cyan animate-pulse" />
                <span className="text-xs font-mono text-cyber-cyan tracking-wider">
                  信号截获 {leaks.length > 1 ? `(${leaks.length})` : ""}
                </span>
                <button
                  onClick={() => setShowBanner(false)}
                  className="ml-auto text-zinc-600 hover:text-zinc-400 text-xs"
                >
                  ✕
                </button>
              </div>
              <p className="text-xs text-zinc-400 mb-3">
                你的脑机接口检测到来自夜之城的加密信号
              </p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {leaks.slice(0, 3).map((leak) => (
                  <div
                    key={leak.id}
                    className="flex items-center justify-between bg-cyber-bg/50 rounded px-3 py-2"
                  >
                    <div>
                      <p className="text-xs font-mono text-zinc-300 truncate max-w-[160px]">
                        {leak.achievementName || `信号 #${leak.id}`}
                      </p>
                      <p className="text-[10px] text-zinc-600">
                        强度 {(leak.leakScore * 100).toFixed(0)}% · 来自 {leak.sourceNickname || "未知"}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDecode(leak.id)}
                      disabled={decoding === leak.id}
                      className="text-xs font-mono px-3 py-1 rounded bg-cyan-900/30 text-cyber-cyan hover:bg-cyan-900/50 transition-colors disabled:opacity-50"
                    >
                      {decoding === leak.id ? "解码中..." : "解码"}
                    </button>
                  </div>
                ))}
              </div>
              {leaks.length > 3 && (
                <p className="text-[10px] text-zinc-600 mt-2 text-center">
                  还有 {leaks.length - 3} 个信号待解码
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Decoded achievement reveal */}
      <AnimatePresence>
        {decodedAchievement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={() => setDecodedAchievement(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-cyber-card border border-cyber-cyan/40 rounded-lg p-6 max-w-sm mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-4">
                <div className="text-3xl mb-2">🔓</div>
                <h3 className="font-mono text-sm text-cyber-cyan tracking-wider">信号解码完成</h3>
              </div>
              <div className="bg-cyber-bg/50 rounded p-4 border border-cyber-border">
                <p className="text-xs text-zinc-500 mb-1">截获的成就</p>
                <p className="text-sm font-mono text-zinc-200">{decodedAchievement.name}</p>
                <p className="text-xs text-zinc-400 mt-1">{decodedAchievement.comment}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-900/30 text-cyber-cyan">
                    {decodedAchievement.rarity}
                  </span>
                  <span className="text-[10px] text-zinc-600">{decodedAchievement.category}</span>
                </div>
              </div>
              <button
                onClick={() => setDecodedAchievement(null)}
                className="w-full mt-4 py-2 text-xs font-mono text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                关闭
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
