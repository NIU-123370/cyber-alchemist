"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getSessionId } from "@/lib/session";

interface NewsData {
  id: number;
  newsDate: string;
  headline: string;
  body: string;
  featuredSessionId: string | null;
  buffType: string | null;
  buffTarget: string | null;
  buffMultiplier: number;
  buffDescription: string | null;
}

export default function DailyNewspaper() {
  const [news, setNews] = useState<NewsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/news");
      if (res.ok) {
        const data = await res.json();
        setNews(data.news);
      }
    } catch (err) {
      console.error("Failed to fetch news:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/news/generate", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setNews(data.news);
      }
    } catch (err) {
      console.error("Failed to generate news:", err);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center py-16">
        <div className="forge-loading mb-6">
          <div className="gear gear-1" />
          <div className="gear gear-2" />
        </div>
        <p className="text-zinc-400 font-mono text-sm">接收夜城信号...</p>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-zinc-500 text-sm">今日日报尚未生成</p>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white text-sm font-mono transition-all disabled:opacity-50"
        >
          {generating ? "生成中..." : "生成今日日报"}
        </button>
      </div>
    );
  }

  const dateStr = new Date(news.newsDate).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Newspaper header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center border-b border-zinc-800 pb-4"
      >
        <p className="text-xs text-zinc-600 font-mono tracking-widest">NIGHT CITY DAILY</p>
        <h2 className="text-2xl font-mono font-bold mt-1 bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
          夜之城日报
        </h2>
        <p className="text-xs text-zinc-600 mt-1">{dateStr}</p>
      </motion.div>

      {/* Headline */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-xl font-mono font-bold text-zinc-100 leading-tight glitch-text">
          {news.headline}
        </h3>
      </motion.div>

      {/* Body */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800"
      >
        <p className="text-sm text-zinc-300 leading-relaxed font-body">
          {news.body}
        </p>
      </motion.div>

      {/* Featured wanted poster */}
      {news.featuredSessionId && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="p-4 rounded-xl bg-gradient-to-r from-red-950/30 to-purple-950/30 border border-red-800/40"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">通缉</span>
            <div>
              <p className="text-xs text-red-400 font-mono">全城通缉令</p>
              <p className="text-sm text-zinc-300">一位骇客刚刚炼制出了 UR 级成就，全城悬赏中...</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Daily buff */}
      {news.buffDescription && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className={`p-4 rounded-xl border ${
            news.buffType === "category_boost"
              ? "border-cyan-800/50 bg-cyan-950/20"
              : "border-amber-800/50 bg-amber-950/20"
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm">今日 Buff</span>
            <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${
              news.buffType === "category_boost"
                ? "bg-cyan-900/50 text-cyan-400"
                : "bg-amber-900/50 text-amber-400"
            }`}>
              {news.buffMultiplier}x
            </span>
          </div>
          <p className="text-sm text-zinc-400">{news.buffDescription}</p>
          {news.buffTarget && (
            <p className="text-xs text-zinc-600 mt-1">目标：{news.buffTarget}</p>
          )}
        </motion.div>
      )}

      {/* Refresh button */}
      <div className="text-center">
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="text-xs text-zinc-600 hover:text-zinc-400 font-mono transition-colors disabled:opacity-50"
        >
          {generating ? "刷新中..." : "刷新日报"}
        </button>
      </div>
    </div>
  );
}
