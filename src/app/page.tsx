"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Forge from "@/components/Forge";
import DailyCheckin from "@/components/DailyCheckin";
import Gallery from "@/components/Gallery";
import CyberpsychosisOverlay from "@/components/CyberpsychosisOverlay";
import CurseIndicator from "@/components/CurseIndicator";
import SignalLeakToast from "@/components/SignalLeakToast";
import { syncNickname } from "@/lib/session";
import { getSessionId } from "@/lib/session";

type Tab = "forge" | "gallery";

const floatingParticles = [
  { left: "10%", delay: "0s", duration: "7s", drift: "15px", color: "#a855f7" },
  { left: "25%", delay: "1.5s", duration: "9s", drift: "-20px", color: "#22d3ee" },
  { left: "45%", delay: "3s", duration: "8s", drift: "10px", color: "#a855f7" },
  { left: "65%", delay: "0.8s", duration: "10s", drift: "-15px", color: "#22d3ee" },
  { left: "80%", delay: "2.2s", duration: "7.5s", drift: "25px", color: "#f472b6" },
  { left: "90%", delay: "4s", duration: "8.5s", drift: "-10px", color: "#a855f7" },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("forge");
  const [psychosisState, setPsychosisState] = useState<{ isActive: boolean; level: number }>({ isActive: false, level: 0 });

  useEffect(() => {
    syncNickname();

    const checkPsychosis = async () => {
      try {
        const sessionId = getSessionId();
        const res = await fetch(`/api/cyberpsychosis?sessionId=${sessionId}`);
        if (res.ok) {
          const data = await res.json();
          setPsychosisState({ isActive: data.isPsychotic, level: data.level });
        }
      } catch {}
    };
    checkPsychosis();
  }, []);

  return (
    <main className="min-h-screen flex flex-col">
      <CyberpsychosisOverlay isActive={psychosisState.isActive} level={psychosisState.level} />
      <CurseIndicator />
      <SignalLeakToast />
      {/* Header */}
      <header className="border-b border-cyber-border bg-cyber-bg/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-600 flex items-center justify-center text-sm shadow-[0_0_12px_rgba(168,85,247,0.4)]">
              ⚡
            </div>
            <div>
              <h1 className="font-mono font-bold text-sm tracking-wider">
                赛博成就炼金器
              </h1>
              <p className="text-xs text-zinc-600">CYBER ACHIEVEMENT FORGE</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/collections"
              className="text-xs font-mono text-zinc-500 hover:text-cyber-purple transition-colors"
            >
              图鉴集
            </Link>
            <Link
              href="/emotions"
              className="text-xs font-mono text-zinc-500 hover:text-cyber-cyan transition-colors"
            >
              情绪
            </Link>
            <Link
              href="/storyline"
              className="text-xs font-mono text-zinc-500 hover:text-cyber-purple transition-colors"
            >
              编年史
            </Link>
            <Link
              href="/furnace"
              className="text-xs font-mono text-zinc-500 hover:text-cyber-gold transition-colors"
            >
              熔炉
            </Link>
            <Link
              href="/cyberware"
              className="text-xs font-mono text-zinc-500 hover:text-cyber-cyan transition-colors"
            >
              义体
            </Link>
            <Link
              href="/news"
              className="text-xs font-mono text-zinc-500 hover:text-cyber-purple transition-colors"
            >
              日报
            </Link>
            <Link
              href="/memory-echo"
              className="text-xs font-mono text-zinc-500 hover:text-pink-400 transition-colors"
            >
              回响
            </Link>
            <Link
              href="/city"
              className="text-xs font-mono text-zinc-500 hover:text-cyber-gold transition-colors"
            >
              都市
            </Link>
            <Link
              href="/quantum"
              className="text-xs font-mono text-zinc-500 hover:text-cyber-cyan transition-colors"
            >
              量子
            </Link>
            <Link
              href="/market"
              className="text-xs font-mono text-zinc-500 hover:text-cyber-gold transition-colors"
            >
              黑市
            </Link>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-cyber-border bg-cyber-bg/50 backdrop-blur-sm sticky top-[73px] z-30">
        <div className="max-w-4xl mx-auto px-4 flex">
          {[
            { key: "forge" as Tab, label: "炼金炉", icon: "⚡" },
            { key: "gallery" as Tab, label: "图鉴墙", icon: "🏛️" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`relative px-6 py-3 text-sm font-mono tracking-wider transition-colors ${
                tab === item.key ? "text-cyber-purple" : "text-zinc-600 hover:text-zinc-400"
              }`}
            >
              <span className="mr-1.5">{item.icon}</span>
              {item.label}
              {tab === item.key && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyber-purple"
                  style={{ boxShadow: "0 0 8px rgba(168,85,247,0.5)" }}
                />
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {tab === "forge" && (
          <motion.div
            key="forge"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            {/* Hero with glow background */}
            <div className="text-center space-y-3 mb-8 hero-glow relative">
              {/* Floating particles */}
              <div className="particle-container">
                {floatingParticles.map((p, i) => (
                  <div
                    key={i}
                    className="floating-particle"
                    style={{
                      left: p.left,
                      bottom: "20%",
                      backgroundColor: p.color,
                      boxShadow: `0 0 6px ${p.color}`,
                      "--delay": p.delay,
                      "--duration": p.duration,
                      "--drift": p.drift,
                    } as React.CSSProperties}
                  />
                ))}
              </div>

              <motion.h2
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-mono font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent title-glow"
              >
                把日常苟且，炼成史诗成就
              </motion.h2>

              {/* Decorative line */}
              <div className="deco-line w-48 mx-auto" />

              <p className="text-sm text-zinc-500">
                输入今天发生的事，AI 为你鉴定成就等级
              </p>
            </div>

            {/* Forge */}
            <Forge />

            {/* Divider */}
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-cyber-border" />
              <span className="text-xs text-zinc-600 font-mono">OR</span>
              <div className="flex-1 h-px bg-cyber-border" />
            </div>

            {/* Daily Checkin */}
            <DailyCheckin />
          </motion.div>
        )}

        {tab === "gallery" && (
          <motion.div
            key="gallery"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h2 className="text-xl font-mono font-bold mb-6 text-zinc-300">
              🏛️ 成就图鉴
            </h2>
            <Gallery />
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-cyber-border py-4 text-center">
        <p className="text-xs text-zinc-700 font-mono">
          CYBER ACHIEVEMENT FORGE v0.1 — 把苟且炼成史诗
        </p>
      </footer>
    </main>
  );
}
