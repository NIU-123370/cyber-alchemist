"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Storyline from "@/components/Storyline";

export default function StorylinePage() {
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
          赛博编年史
        </h1>
        <div className="w-16" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 p-4 rounded-xl bg-gradient-to-br from-cyber-purple/10 to-cyber-cyan/10 border border-cyber-border"
      >
        <p className="text-sm text-zinc-400">
          AI 将你最近的成就编织成一个赛博朋克短篇故事。看看你的日常如何变成传说。
        </p>
      </motion.div>

      <Storyline />
    </main>
  );
}
