"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Collections from "@/components/Collections";

export default function CollectionsPage() {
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
          图鉴集
        </h1>
        <div className="w-16" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 p-4 rounded-xl bg-gradient-to-br from-cyber-purple/10 to-cyber-cyan/10 border border-cyber-border"
      >
        <p className="text-sm text-zinc-400">
          收集特定系列的成就，解锁图鉴集奖励。每个图鉴集需要收集对应系列的一定数量成就。
        </p>
      </motion.div>

      <Collections />
    </main>
  );
}
