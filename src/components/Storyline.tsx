"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generateStoryline } from "@/lib/api";
import { getSessionId } from "@/lib/session";

export default function Storyline() {
  const [story, setStory] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [meta, setMeta] = useState<{ count: number; days: number } | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError("");
    setStory(null);

    try {
      const sessionId = getSessionId();
      const data = await generateStoryline(sessionId, 7);
      setStory(data.story);
      setMeta({ count: data.achievementCount, days: data.days });
    } catch (err: any) {
      setError(err.message || "生成故事线失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-6 py-3 rounded-xl font-bold text-sm tracking-wider transition-all duration-300 disabled:opacity-30 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] active:scale-[0.98]"
        >
          {loading ? "编年史官执笔中..." : "生成赛博朋克故事线"}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-8"
          >
            <motion.p
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-zinc-400 font-mono text-sm"
            >
              编年史官正在将你的成就编织成传说...
            </motion.p>
          </motion.div>
        )}

        {story && !loading && (
          <motion.div
            key="story"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-xl bg-cyber-card border border-cyber-border"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-sm">
                📜
              </div>
              <div>
                <h3 className="font-mono font-bold text-sm">赛博编年史</h3>
                {meta && (
                  <p className="text-xs text-zinc-600">
                    基于最近 {meta.days} 天的 {meta.count} 个成就生成
                  </p>
                )}
              </div>
            </div>

            <div className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {story}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(story);
                  alert("故事已复制！");
                }}
                className="text-xs text-zinc-500 hover:text-cyber-cyan transition-colors font-mono"
              >
                复制故事
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-lg bg-red-900/30 border border-red-800/50 text-red-400 text-sm text-center"
        >
          {error}
        </motion.div>
      )}
    </div>
  );
}
