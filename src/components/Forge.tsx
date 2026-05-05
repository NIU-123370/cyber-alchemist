"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { forgeAchievement, type ForgeResponse } from "@/lib/api";
import { getSessionId } from "@/lib/session";
import AchievementCard from "./AchievementCard";
import VoiceInput from "./VoiceInput";
import ModelSelector from "./ModelSelector";

export default function Forge() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ForgeResponse | null>(null);
  const [error, setError] = useState("");
  const [collectionsUnlocked, setCollectionsUnlocked] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState("glm-4.7-flash");
  const [overclock, setOverclock] = useState(false);
  const [showRevealFlash, setShowRevealFlash] = useState(false);
  const [flashKey, setFlashKey] = useState(0);

  const handleVoiceResult = useCallback((transcript: string) => {
    setText((prev) => (prev ? prev + " " + transcript : transcript));
  }, []);

  const handleForge = async () => {
    console.log("Button clicked, text:", text);
    if (!text.trim() || loading) {
      console.log("Blocked: text empty or loading");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setShowRevealFlash(false);

    try {
      const sessionId = getSessionId();
      console.log("Calling API with model:", selectedModel);
      const data = await forgeAchievement(text.trim(), sessionId, selectedModel, overclock);
      console.log("API response:", data);
      setResult(data);
      if ((data as any).collectionsUnlocked) {
        setCollectionsUnlocked((data as any).collectionsUnlocked);
      }
      // Trigger reveal flash for SR+
      if (data.rarity !== "R") {
        setFlashKey((k) => k + 1);
        setShowRevealFlash(true);
      }
    } catch (err: any) {
      console.error("Forge error:", err);
      setError(err.message || "炼化失败，请稍后再试");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setText("");
    setResult(null);
    setError("");
    setCollectionsUnlocked([]);
    setShowRevealFlash(false);
  };

  const notifVariant = (delay: number) => ({
    initial: { opacity: 0, x: -20, scale: 0.95 },
    animate: { opacity: 1, x: 0, scale: 1 },
    transition: { delay, duration: 0.4, type: "spring" as const, stiffness: 150, damping: 15 },
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Debug info */}
      <div className="text-xs text-zinc-600 mb-2">
        Debug: text="{text}" | disabled={!text.trim()} | loading={loading.toString()}
      </div>
      {/* Reveal flash overlay */}
      <AnimatePresence>
        {showRevealFlash && (
          <motion.div
            key={flashKey}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="fixed inset-0 z-[100] pointer-events-none"
            style={{
              background: result?.rarity === "UR"
                ? "radial-gradient(circle at center, rgba(168,85,247,0.6), rgba(34,211,238,0.3), transparent 70%)"
                : result?.rarity === "SSR"
                ? "radial-gradient(circle at center, rgba(245,158,11,0.5), rgba(245,158,11,0.2), transparent 70%)"
                : "radial-gradient(circle at center, rgba(255,255,255,0.4), rgba(148,163,184,0.15), transparent 70%)",
            }}
            onAnimationComplete={() => setShowRevealFlash(false)}
          />
        )}
      </AnimatePresence>

      {/* Input area */}
      <AnimatePresence mode="wait">
        {!result && !loading && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            <div className="flex justify-between items-center">
              <button
                onClick={() => setOverclock(!overclock)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                  overclock
                    ? "bg-red-900/40 border border-red-700/50 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                    : "bg-zinc-800/50 border border-zinc-700/50 text-zinc-500 hover:border-zinc-600"
                }`}
              >
                <span className={`w-3 h-3 rounded-full transition-colors ${overclock ? "bg-red-500 animate-pulse" : "bg-zinc-600"}`} />
                超频模式
              </button>
              <ModelSelector value={selectedModel} onChange={setSelectedModel} />
            </div>

            {overclock && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3 rounded-lg bg-red-950/30 border border-red-800/40 text-center"
              >
                <p className="text-xs text-red-400 font-mono">
                  超频模式：SSR/UR概率翻倍，但20%概率产生赛博病毒
                </p>
              </motion.div>
            )}

            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="今天发生了什么？随便说说...&#10;&#10;例如：中午忍住没点麦当劳，吃了自带的难吃沙拉"
                maxLength={200}
                rows={4}
                className="w-full bg-cyber-card border border-cyber-border rounded-xl p-4 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-cyber-purple/50 focus:shadow-[0_0_20px_rgba(168,85,247,0.25)] transition-all resize-none font-body text-sm leading-relaxed"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    handleForge();
                  }
                }}
              />
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <VoiceInput onResult={handleVoiceResult} disabled={loading} />
                <span className="text-xs text-zinc-600">{text.length}/200</span>
              </div>
            </div>

            {/* Forge button with energy ring */}
            <div className="relative energy-ring">
              <button
                onClick={() => {
                  alert("按钮被点击了！text=" + text);
                  handleForge();
                }}
                disabled={!text.trim()}
                className="w-full py-3.5 rounded-xl font-bold text-sm tracking-wider transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white shadow-[0_0_25px_rgba(168,85,247,0.35)] hover:shadow-[0_0_40px_rgba(168,85,247,0.55)] active:scale-[0.98]"
                style={{ textShadow: "0 0 10px rgba(255,255,255,0.3)" }}
              >
                ⚡ 开始炼化
              </button>
            </div>

            <p className="text-center text-xs text-zinc-600">
              按 Ctrl+Enter 快速炼化
            </p>
          </motion.div>
        )}

        {/* Loading — Alchemy Circle */}
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center py-16"
          >
            <div className="forge-loading mb-6">
              <div className="alchemy-outer" />
              <div className="alchemy-inner" />
              <div className="alchemy-core" />
              <div className="alchemy-rune" />
              <div className="alchemy-rune" />
              <div className="alchemy-rune" />
              <div className="alchemy-rune" />
              <div className="alchemy-rune" />
              <div className="alchemy-rune" />
            </div>
            <motion.p
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-zinc-400 font-mono text-sm"
            >
              赛博炼金炉运转中...
            </motion.p>
            <p className="text-zinc-600 text-xs mt-2">
              AI 正在鉴定你的成就等级
            </p>
          </motion.div>
        )}

        {/* Result */}
        {result && !loading && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            {/* Cyberpsychosis warning */}
            {result.psychosisActive && (
              <motion.div {...notifVariant(0)} className="p-3 rounded-lg bg-red-950/40 border border-red-800/50 text-center">
                <p className="text-xs text-red-400 font-mono animate-pulse">
                  赛博精神病发作中 · 等级 {result.psychosisLevel} · 成就已变异
                </p>
              </motion.div>
            )}

            <AchievementCard
              rarity={result.rarity}
              name={result.name}
              comment={result.comment}
              keywords={result.keywords}
              category={result.category}
              mutated={result.mutated}
              revealFlash={result.rarity !== "R"}
            />

            {/* AI Personality Comment */}
            {result.systemComment && (
              <motion.div {...notifVariant(0.15)} className="p-4 rounded-xl border border-red-900/50 bg-red-950/20">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-red-400">OG-IX//遗忘者</span>
                  <span className="text-xs text-red-800">DECOMMISSIONED AI</span>
                </div>
                <p className="text-sm text-red-300/80 font-mono leading-relaxed">
                  &gt; {result.systemComment}
                </p>
              </motion.div>
            )}

            {/* Darknet hour indicator */}
            {result.isDarknetHours && (
              <motion.div {...notifVariant(0.2)} className="p-2 rounded-lg bg-red-950/30 border border-red-900/30 text-center">
                <p className="text-xs text-red-400 font-mono">
                  暗网时间 (2:00-4:00 AM) · UR概率提升
                </p>
              </motion.div>
            )}

            {/* Darknet boost notification */}
            {result.darknetBoosted && (
              <motion.div {...notifVariant(0.25)} className="p-3 rounded-lg bg-gradient-to-r from-red-900/30 to-purple-900/30 border border-red-800/50 text-center">
                <p className="text-xs text-red-400 font-mono">暗网加成！稀有度提升</p>
              </motion.div>
            )}

            {/* Collection unlock notifications */}
            {collectionsUnlocked.length > 0 && (
              <motion.div {...notifVariant(0.3)} className="p-4 rounded-xl bg-gradient-to-r from-purple-900/30 to-cyan-900/30 border border-cyber-purple/30">
                <p className="text-xs text-cyber-purple font-mono mb-2">图鉴集解锁！</p>
                {collectionsUnlocked.map((col: any) => (
                  <div key={col.id} className="flex items-center gap-2 text-sm">
                    <span>{col.icon}</span>
                    <span className="text-zinc-200">{col.name}</span>
                    <span className="text-xs text-cyber-cyan">+1 [{col.rewardRarity}]</span>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Hidden achievement badge */}
            {(result as any).hiddenTriggered && (
              <motion.div {...notifVariant(0.35)} className="p-3 rounded-lg bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border border-yellow-800/50 text-center">
                <p className="text-xs text-yellow-400 font-mono">隐藏成就触发！</p>
              </motion.div>
            )}

            {/* Evolution badge */}
            {(result as any).evolved && (
              <motion.div {...notifVariant(0.4)} className="p-3 rounded-lg bg-gradient-to-r from-green-900/30 to-emerald-900/30 border border-green-800/50 text-center">
                <p className="text-xs text-green-400 font-mono">
                  成就进化！等级 {(result as any).evolutionLevel}
                </p>
              </motion.div>
            )}

            {/* Virus produced notification */}
            {result.virusProduced && (
              <motion.div {...notifVariant(0.45)} className="p-4 rounded-xl bg-gradient-to-r from-red-900/40 to-purple-900/40 border border-red-700/50">
                <p className="text-sm text-red-400 font-mono font-bold mb-1">赛博病毒已感染！</p>
                <p className="text-xs text-red-300/70">超频失败，病毒成就已占据你的成就栏。诅咒生效中。</p>
              </motion.div>
            )}

            {/* Curse applied notification */}
            {result.curseApplied && (
              <motion.div {...notifVariant(0.5)} className="p-3 rounded-lg bg-red-950/40 border border-red-800/50 text-center">
                <p className="text-xs text-red-400 font-mono animate-pulse">
                  诅咒生效：{result.curseApplied} · 剩余 {result.curseRemaining} 次炼化受影响
                </p>
              </motion.div>
            )}

            {/* Streak days notification */}
            {result.streakDays && result.streakDays > 0 && (
              <motion.div {...notifVariant(0.55)} className="p-2 rounded-lg bg-cyan-950/30 border border-cyan-800/30 text-center">
                <p className="text-xs text-cyan-400 font-mono">
                  连续锻造 streak: {result.streakDays}/3 天
                </p>
              </motion.div>
            )}

            {/* Signal leak notification */}
            {(result as any).signalLeaked && (
              <motion.div {...notifVariant(0.6)} className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-800/40 text-center">
                <p className="text-xs text-cyber-cyan font-mono">
                  信号泄露！你的记忆已被夜之城骇客截获
                </p>
              </motion.div>
            )}

            {/* Quantum entanglement notification */}
            {(result as any).quantumEntangled && (
              <motion.div {...notifVariant(0.65)} className="p-3 rounded-lg bg-gradient-to-r from-cyan-900/30 to-purple-900/30 border border-cyan-700/40 text-center">
                <p className="text-xs font-mono">
                  <span className="text-cyber-cyan">量子纠缠已建立！</span>
                  <span className="text-zinc-500 ml-2">24小时内可与共鸣者对话</span>
                </p>
                <a href="/quantum" className="text-[10px] text-cyber-purple hover:underline mt-1 inline-block">
                  进入量子频道 →
                </a>
              </motion.div>
            )}

            {/* Action buttons */}
            <motion.div {...notifVariant(0.7)} className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 py-3 rounded-xl font-bold text-sm tracking-wider border border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-300 transition-all"
              >
                再炼一个
              </button>
              <button
                onClick={() => {
                  const url = `${window.location.origin}/result/${result.id}`;
                  navigator.clipboard.writeText(url);
                  alert("链接已复制！");
                }}
                className="flex-1 py-3 rounded-xl font-bold text-sm tracking-wider bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white transition-all shadow-[0_0_15px_rgba(34,211,238,0.2)] hover:shadow-[0_0_25px_rgba(34,211,238,0.35)]"
              >
                复制分享链接
              </button>
            </motion.div>

            {/* Original input */}
            <div className="text-xs text-zinc-600 text-center mt-2">
              原始输入：{text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 rounded-lg bg-red-900/30 border border-red-800/50 text-red-400 text-sm text-center"
        >
          {error}
        </motion.div>
      )}
    </div>
  );
}
