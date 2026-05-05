"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import CyberwarePanel from "@/components/CyberwarePanel";

export default function CyberwarePage() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b border-cyber-border bg-cyber-bg/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors">← 返回</Link>
            <div className="w-px h-4 bg-cyber-border" />
            <div>
              <h1 className="font-mono font-bold text-sm tracking-wider text-cyber-cyan">义体槽位</h1>
              <p className="text-xs text-zinc-600">CYBERWARE SLOTS</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center space-y-2 mb-8">
            <motion.h2 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-mono font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              装配你的义体
            </motion.h2>
            <p className="text-sm text-zinc-500">将成就装备到身体槽位，触发套装效果</p>
          </div>
          <CyberwarePanel />
        </motion.div>
      </div>

      <footer className="border-t border-cyber-border py-4 text-center">
        <p className="text-xs text-zinc-700 font-mono">CYBERWARE v0.1 — 义体共鸣 · 套装加成</p>
      </footer>
    </main>
  );
}
