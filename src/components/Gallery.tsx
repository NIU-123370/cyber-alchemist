"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getGallery, type Achievement, type GalleryResponse } from "@/lib/api";
import { getSessionId } from "@/lib/session";
import AchievementCard from "./AchievementCard";

export default function Gallery() {
  const [data, setData] = useState<GalleryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Achievement | null>(null);

  useEffect(() => {
    loadGallery();
  }, []);

  const loadGallery = async () => {
    try {
      const sessionId = getSessionId();
      const result = await getGallery(sessionId);
      setData(result);
    } catch (err) {
      console.error("Failed to load gallery:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="inline-block w-8 h-8 border-2 border-zinc-600 border-t-cyber-purple rounded-full animate-spin" />
      </div>
    );
  }

  if (!data || data.achievements.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-zinc-600 text-lg mb-2">图鉴空空如也</p>
        <p className="text-zinc-700 text-sm">去炼金炉炼化你的第一个成就吧</p>
      </div>
    );
  }

  const filtered =
    filter === "all"
      ? data.achievements
      : data.achievements.filter((a) => a.rarity === filter);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-5 gap-2">
        {(["R", "SR", "SSR", "UR"] as const).map((r) => (
          <div
            key={r}
            className="text-center p-3 rounded-lg bg-cyber-card border border-cyber-border"
          >
            <div className="text-lg font-mono font-bold text-zinc-300">
              {data.stats[r]}
            </div>
            <div className="text-xs text-zinc-600">{r}</div>
          </div>
        ))}
        <div className="text-center p-3 rounded-lg bg-cyber-card border border-cyber-border">
          <div className="text-lg font-mono font-bold text-zinc-300">
            {data.stats.total}
          </div>
          <div className="text-xs text-zinc-600">总计</div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {["all", "R", "SR", "SSR", "UR"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-mono whitespace-nowrap transition-all ${
              filter === f
                ? "bg-cyber-purple/20 border border-cyber-purple/50 text-cyber-purple"
                : "bg-cyber-card border border-cyber-border text-zinc-500 hover:text-zinc-400"
            }`}
          >
            {f === "all" ? "全部" : f}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <AchievementCard
              rarity={a.rarity}
              name={a.name}
              comment={a.comment}
              keywords={a.keywords}
              category={a.category}
              compact
              onClick={() => setSelected(a)}
            />
          </motion.div>
        ))}
      </div>

      {/* Modal */}
      {selected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <AchievementCard
              rarity={selected.rarity}
              name={selected.name}
              comment={selected.comment}
              keywords={selected.keywords}
              category={selected.category}
              inputText={selected.input_text}
            />
            <button
              onClick={() => setSelected(null)}
              className="w-full mt-3 py-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              关闭
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
