"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getDaily, claimDaily, type Achievement } from "@/lib/api";
import { getSessionId } from "@/lib/session";
import AchievementCard from "./AchievementCard";

export default function DailyCheckin() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [claimed, setClaimed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCards, setShowCards] = useState(false);

  useEffect(() => {
    loadDaily();
  }, []);

  const loadDaily = async () => {
    try {
      const sessionId = getSessionId();
      const data = await getDaily(sessionId);
      setAchievements(data.achievements);
      setClaimed(data.claimed);
    } catch (err) {
      console.error("Failed to load daily:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    try {
      const sessionId = getSessionId();
      await claimDaily(sessionId);
      setClaimed(true);
      setShowCards(true);
    } catch (err) {
      console.error("Failed to claim:", err);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block w-6 h-6 border-2 border-zinc-600 border-t-cyber-cyan rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-sm text-zinc-500 tracking-wider">
          🎁 今日签到成就
        </h2>
        <span className="text-xs text-zinc-600">
          {new Date().toLocaleDateString("zh-CN")}
        </span>
      </div>

      {/* Claim button or cards */}
      <AnimatePresence mode="wait">
        {!claimed ? (
          <motion.div
            key="unclaimed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Preview (blurred) */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {achievements.map((a, i) => (
                <div
                  key={i}
                  className="h-20 rounded-lg bg-cyber-card border border-cyber-border blur-[3px] opacity-50"
                />
              ))}
            </div>

            <button
              onClick={handleClaim}
              className="w-full py-3 rounded-xl font-bold text-sm tracking-wider border border-cyber-cyan/30 text-cyber-cyan hover:bg-cyber-cyan/10 hover:border-cyber-cyan/50 transition-all"
            >
              领取今日签到成就
            </button>
          </motion.div>
        ) : showCards ? (
          <motion.div
            key="cards"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            {achievements.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2 }}
              >
                <AchievementCard
                  rarity={a.rarity}
                  name={a.name}
                  comment={a.comment}
                  keywords={a.keywords}
                  category={a.category}
                  compact
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="claimed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-4"
          >
            <p className="text-zinc-500 text-sm">今日签到成就已领取 ✓</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
              {achievements.map((a) => (
                <AchievementCard
                  key={a.id}
                  rarity={a.rarity}
                  name={a.name}
                  comment={a.comment}
                  keywords={a.keywords}
                  category={a.category}
                  compact
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
