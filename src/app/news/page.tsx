"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import DailyNewspaper from "@/components/DailyNewspaper";

export default function NewsPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b border-cyber-border bg-cyber-bg/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors">← 返回</Link>
            <div className="w-px h-4 bg-cyber-border" />
            <div>
              <h1 className="font-mono font-bold text-sm tracking-wider text-cyber-purple">夜城日报</h1>
              <p className="text-xs text-zinc-600">NIGHT CITY DAILY</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center space-y-2 mb-8">
            <motion.h2 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-mono font-bold bg-gradient-to-r from-purple-400 to-red-400 bg-clip-text text-transparent">
              今日全城快报
            </motion.h2>
            <p className="text-sm text-zinc-500">AI 生成的赛博朋克日报，附带全服 Buff</p>
          </div>
          <DailyNewspaper />
        </motion.div>
      </div>

      <footer className="border-t border-cyber-border py-4 text-center">
        <p className="text-xs text-zinc-700 font-mono">NIGHT CITY DAILY v0.1 — 全服事件 · 每日 Buff</p>
      </footer>
    </main>
  );
}
