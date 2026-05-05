"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getCollections, type AchievementCollection } from "@/lib/api";
import { getSessionId } from "@/lib/session";

export default function Collections() {
  const [collections, setCollections] = useState<AchievementCollection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCollections();
  }, []);

  async function loadCollections() {
    try {
      const sessionId = getSessionId();
      const data = await getCollections(sessionId);
      setCollections(data.collections);
    } catch (err) {
      console.error("Failed to load collections:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-6 h-6 border-2 border-cyber-purple border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {collections.map((col, index) => (
        <motion.div
          key={col.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className={`p-4 rounded-xl border transition-all ${
            col.unlocked
              ? "bg-cyber-purple/10 border-cyber-purple/30"
              : "bg-cyber-card border-cyber-border"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="text-2xl">{col.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-mono font-bold text-sm">{col.name}</h3>
                {col.unlocked && (
                  <span className="px-2 py-0.5 rounded text-xs bg-cyber-purple/20 text-cyber-purple">
                    已解锁
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 mt-1">{col.description}</p>
            </div>
            <div className="text-right">
              <div className="text-xs text-zinc-500">
                {col.progress}/{col.requiredCount}
              </div>
              <div className="text-xs text-cyber-cyan">奖励: [{col.rewardRarity}]</div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-3 h-1.5 bg-cyber-bg rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${Math.min(100, (col.progress / col.requiredCount) * 100)}%`,
              }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className={`h-full rounded-full ${
                col.unlocked
                  ? "bg-gradient-to-r from-purple-500 to-cyan-500"
                  : "bg-zinc-700"
              }`}
            />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
