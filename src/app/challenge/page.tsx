"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getActiveChallenge, type Challenge } from "@/lib/api";

export default function ChallengePage() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const data = await getActiveChallenge();
      setChallenge(data.challenge);
    } catch (err) {
      console.error("Failed to load challenge:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen p-4 max-w-2xl mx-auto flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyber-purple border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="text-sm text-zinc-400 hover:text-cyber-cyan transition-colors font-mono"
        >
          ← 返回首页
        </Link>
        <h1 className="text-xl font-mono font-bold text-cyber-purple">
          挑战赛
        </h1>
        <div className="w-16" />
      </div>

      {!challenge ? (
        <div className="text-center py-12 text-zinc-500">
          <p className="text-lg mb-2">暂无进行中的挑战</p>
          <p className="text-sm">敬请期待下一场挑战赛！</p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-xl bg-gradient-to-br from-cyber-purple/20 to-cyber-cyan/20 border border-cyber-purple/30"
        >
          <div className="text-xs text-cyber-purple font-mono mb-2">
            本周挑战
          </div>
          <h2 className="text-xl font-mono font-bold text-zinc-100 mb-2">
            {challenge.title}
          </h2>
          <p className="text-sm text-zinc-400 mb-4">
            {challenge.description}
          </p>
          <div className="flex gap-4 text-xs text-zinc-500">
            <span>参与人数: {challenge.participantCount}</span>
            <span>
              结束时间: {new Date(challenge.endDate).toLocaleDateString("zh-CN")}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {challenge.themeKeywords.map((kw) => (
              <span
                key={kw}
                className="px-2 py-1 rounded text-xs bg-cyber-purple/10 text-cyber-purple border border-cyber-purple/20"
              >
                {kw}
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </main>
  );
}
