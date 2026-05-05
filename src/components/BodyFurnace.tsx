"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getSessionId } from "@/lib/session";
import AchievementCard from "./AchievementCard";

interface ConsumableAchievement {
  id: number;
  name: string;
  comment: string;
  rarity: string;
  keywords: string[];
  category: string;
  badgeIndex: number;
  createdAt: string;
}

interface FurnaceResult {
  achievement: {
    id: number;
    rarity: string;
    name: string;
    comment: string;
    systemComment: string;
    keywords: string[];
    category: string;
    badgeIndex: number;
  };
  consumedIds: number[];
}

export default function BodyFurnace() {
  const [consumable, setConsumable] = useState<ConsumableAchievement[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [result, setResult] = useState<FurnaceResult | null>(null);
  const [error, setError] = useState("");
  const [isOnCooldown, setIsOnCooldown] = useState(false);
  const [cooldownUntil, setCooldownUntil] = useState<string | null>(null);

  useEffect(() => {
    fetchConsumable();
  }, []);

  const fetchConsumable = async () => {
    setFetching(true);
    try {
      const sessionId = getSessionId();
      const res = await fetch(`/api/furnace?sessionId=${sessionId}`);
      if (!res.ok) throw new Error("获取数据失败");
      const data = await res.json();
      setConsumable(data.achievements);
      setIsOnCooldown(data.isOnCooldown);
      setCooldownUntil(data.cooldownUntil);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setFetching(false);
    }
  };

  const toggleSelect = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) {
      next.delete(id);
    } else if (next.size < 5) {
      next.add(id);
    }
    setSelected(next);
  };

  const handleFuse = async () => {
    if (selected.size < 3 || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const sessionId = getSessionId();
      const res = await fetch("/api/furnace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          achievementIds: Array.from(selected),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "融合失败");
      }
      setResult(data);
      setSelected(new Set());
      // Refresh consumable list
      await fetchConsumable();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getCooldownRemaining = () => {
    if (!cooldownUntil) return "";
    const diff = new Date(cooldownUntil).getTime() - Date.now();
    if (diff <= 0) return "";
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m`;
  };

  if (fetching) {
    return (
      <div className="flex flex-col items-center py-16">
        <div className="forge-loading mb-6">
          <div className="gear gear-1" />
          <div className="gear gear-2" />
        </div>
        <p className="text-zinc-400 font-mono text-sm">扫描可回收成就...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cooldown warning */}
      {isOnCooldown && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-3 rounded-lg bg-amber-950/30 border border-amber-800/50 text-center"
        >
          <p className="text-xs text-amber-400 font-mono">
            熔炉冷却中 · 剩余 {getCooldownRemaining()}
          </p>
        </motion.div>
      )}

      {/* Selection counter */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">
          选择 3-5 个 R 级成就投入熔炉
        </p>
        <span className={`text-sm font-mono ${selected.size >= 3 ? "text-cyber-cyan" : "text-zinc-600"}`}>
          {selected.size}/5
        </span>
      </div>

      {/* Achievement grid */}
      {consumable.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-zinc-500 text-sm">没有可回收的 R 级成就</p>
          <p className="text-zinc-600 text-xs mt-1">去炼化一些成就吧</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {consumable.map((a) => (
            <motion.div
              key={a.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleSelect(a.id)}
              className={`
                relative cursor-pointer rounded-xl border p-4 transition-all
                ${selected.has(a.id)
                  ? "border-cyber-cyan bg-cyber-cyan/5 shadow-[0_0_15px_rgba(34,211,238,0.15)]"
                  : "border-cyber-border bg-cyber-card hover:border-zinc-600"
                }
              `}
            >
              {selected.has(a.id) && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 w-5 h-5 rounded-full bg-cyber-cyan flex items-center justify-center"
                >
                  <span className="text-xs text-black font-bold">✓</span>
                </motion.div>
              )}
              <p className="text-xs text-zinc-500 font-mono mb-1">R</p>
              <p className="text-sm font-mono text-zinc-200 line-clamp-1">{a.name}</p>
              <p className="text-xs text-zinc-500 mt-1 line-clamp-1">{a.comment}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Fuse button */}
      <button
        onClick={handleFuse}
        disabled={selected.size < 3 || loading || isOnCooldown}
        className="w-full py-3.5 rounded-xl font-bold text-sm tracking-wider transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] active:scale-[0.98]"
      >
        {loading ? "融合中..." : `投入熔炉 (${selected.size})`}
      </button>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-lg bg-red-900/30 border border-red-800/50 text-red-400 text-sm text-center"
        >
          {error}
        </motion.div>
      )}

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="text-center">
              <p className="text-xs text-cyber-gold font-mono mb-2">融合完成</p>
            </div>
            <AchievementCard
              rarity={result.achievement.rarity as "R" | "SR" | "SSR" | "UR"}
              name={result.achievement.name}
              comment={result.achievement.comment}
              keywords={result.achievement.keywords}
              category={result.achievement.category}
            />
            {result.achievement.systemComment && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="p-4 rounded-xl border border-red-900/50 bg-red-950/20"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-red-400">OG-IX//义体熔炉</span>
                </div>
                <p className="text-sm text-red-300/80 font-mono leading-relaxed">
                  &gt; {result.achievement.systemComment}
                </p>
              </motion.div>
            )}
            <p className="text-xs text-zinc-600 text-center">
              消耗了 {result.consumedIds.length} 个 R 级成就
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
