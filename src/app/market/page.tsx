"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import BlackMarket from "@/components/BlackMarket";

export default function MarketPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b border-cyber-border bg-cyber-bg/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors">
              ← 返回
            </Link>
            <div className="w-px h-4 bg-cyber-border" />
            <div>
              <h1 className="font-mono font-bold text-sm tracking-wider text-cyber-gold">
                暗网黑市
              </h1>
              <p className="text-xs text-zinc-600">DARKNET BLACK MARKET</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center space-y-2 mb-8">
            <motion.h2
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-mono font-bold bg-gradient-to-r from-yellow-400 to-red-400 bg-clip-text text-transparent"
            >
              成就黑市交易
            </motion.h2>
            <p className="text-sm text-zinc-500">
              供需决定价格，稀缺即价值。牛马越多，自律越贵
            </p>
          </div>
          <BlackMarket />
        </motion.div>
      </div>

      <footer className="border-t border-cyber-border py-4 text-center">
        <p className="text-xs text-zinc-700 font-mono">
          DARKNET BLACK MARKET v0.1 — 动态经济 · 价格波动
        </p>
      </footer>
    </main>
  );
}
