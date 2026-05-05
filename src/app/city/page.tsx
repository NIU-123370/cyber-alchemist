"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import CyberCity from "@/components/CyberCity";

export default function CityPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b border-cyber-border bg-cyber-bg/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors">
              ← 返回
            </Link>
            <div className="w-px h-4 bg-cyber-border" />
            <div>
              <h1 className="font-mono font-bold text-sm tracking-wider text-cyber-purple">
                赛博都市
              </h1>
              <p className="text-xs text-zinc-600">NIGHT CITY VISUALIZATION</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Hero text */}
          <div className="text-center space-y-2 mb-8">
            <motion.h2
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-mono font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent"
            >
              全服共建的赛博都市
            </motion.h2>
            <p className="text-sm text-zinc-500">
              每位行者的成就化为城市的霓虹与钢铁，UR 成就升起通天巨塔
            </p>
          </div>

          {/* City Canvas */}
          <CyberCity />

          {/* Legend */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: "贫民窟霓虹", desc: "牛马/生存成就", color: "#a855f7", icon: "🏚️" },
              { label: "社交街区", desc: "社交系列成就", color: "#22d3ee", icon: "🌆" },
              { label: "自律之塔", desc: "自律系列成就", color: "#f59e0b", icon: "🏛️" },
              { label: "摆烂巷", desc: "摆烂系列成就", color: "#c084fc", icon: "🌙" },
              { label: "荒坂塔", desc: "UR 成就驱动", color: "#a855f7", icon: "🏢" },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-cyber-card border border-cyber-border rounded-lg p-3 flex items-center gap-3"
              >
                <span className="text-xl">{item.icon}</span>
                <div>
                  <p className="text-xs font-mono font-bold" style={{ color: item.color }}>
                    {item.label}
                  </p>
                  <p className="text-[10px] text-zinc-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <footer className="border-t border-cyber-border py-4 text-center">
        <p className="text-xs text-zinc-700 font-mono">
          NIGHT CITY VISUALIZATION v0.1 — 数据驱动 · 实时渲染
        </p>
      </footer>
    </main>
  );
}
