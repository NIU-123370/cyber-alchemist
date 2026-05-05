"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import BodyFurnace from "@/components/BodyFurnace";

export default function FurnacePage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-cyber-border bg-cyber-bg/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              ← 返回
            </Link>
            <div className="w-px h-4 bg-cyber-border" />
            <div>
              <h1 className="font-mono font-bold text-sm tracking-wider text-cyber-gold">
                义体熔炉
              </h1>
              <p className="text-xs text-zinc-600">BODY FURNACE</p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Hero */}
          <div className="text-center space-y-2 mb-8">
            <motion.h2
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-mono font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent"
            >
              废料重铸，数据新生
            </motion.h2>
            <p className="text-sm text-zinc-500">
              投入 3-5 个 R 级成就，融合出更高级的产物
            </p>
          </div>

          <BodyFurnace />
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="border-t border-cyber-border py-4 text-center">
        <p className="text-xs text-zinc-700 font-mono">
          FURNACE v0.1 — 24小时冷却 · 每日限一次
        </p>
      </footer>
    </main>
  );
}
