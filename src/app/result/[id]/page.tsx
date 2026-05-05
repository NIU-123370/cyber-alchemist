"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { getAchievement, type Achievement } from "@/lib/api";
import AchievementCard from "@/components/AchievementCard";
import { toPng } from "html-to-image";

export default function ResultPage() {
  const params = useParams();
  const [achievement, setAchievement] = useState<Achievement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (params.id) {
      loadAchievement(Number(params.id));
    }
  }, [params.id]);

  const loadAchievement = async (id: number) => {
    try {
      const data = await getAchievement(id);
      setAchievement(data);
    } catch (err: any) {
      setError(err.message || "成就不存在");
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePoster = async () => {
    const poster = document.getElementById("poster");
    if (!poster || generating) return;

    setGenerating(true);
    try {
      const dataUrl = await toPng(poster, {
        backgroundColor: "#0a0a0f",
        pixelRatio: 2,
      });

      const link = document.createElement("a");
      link.download = `cyber-achievement-${achievement?.id}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate poster:", err);
      alert("海报生成失败，请截图分享");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-zinc-600 border-t-cyber-purple rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !achievement) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-zinc-500 text-lg mb-4">{error || "成就不存在"}</p>
          <a
            href="/"
            className="text-cyber-purple hover:text-cyber-neon-purple transition-colors text-sm"
          >
            ← 返回炼金炉
          </a>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-6"
      >
        {/* Header */}
        <div className="text-center">
          <p className="text-xs text-zinc-600 font-mono mb-1">
            ACHIEVEMENT UNLOCKED
          </p>
          <h1 className="text-lg font-mono font-bold text-zinc-300">
            成就解锁
          </h1>
        </div>

        {/* Poster area */}
        <div id="poster" className="p-6 bg-cyber-bg rounded-2xl">
          {/* Watermark */}
          <div className="text-center mb-4">
            <p className="text-xs text-zinc-700 font-mono">
              赛博成就炼金器 — CYBER ACHIEVEMENT FORGE
            </p>
          </div>

          <AchievementCard
            rarity={achievement.rarity}
            name={achievement.name}
            comment={achievement.comment}
            keywords={achievement.keywords}
            category={achievement.category}
          />

          {/* Stats */}
          <div className="mt-4 text-center">
            <p className="text-xs text-zinc-600">
              成就编号 #{String(achievement.id).padStart(6, "0")}
            </p>
            <p className="text-xs text-zinc-700 mt-1">
              {new Date(achievement.created_at).toLocaleString("zh-CN")}
            </p>
          </div>

          {/* QR placeholder */}
          <div className="mt-4 flex justify-center">
            <div className="w-16 h-16 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs text-zinc-600">
              QR
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <a
            href="/"
            className="flex-1 py-3 rounded-xl font-bold text-sm text-center tracking-wider border border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-300 transition-all"
          >
            返回首页
          </a>
          <button
            onClick={handleGeneratePoster}
            disabled={generating}
            className="flex-1 py-3 rounded-xl font-bold text-sm tracking-wider bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white transition-all disabled:opacity-50"
          >
            {generating ? "生成中..." : "下载海报"}
          </button>
        </div>

        {/* Share hint */}
        <p className="text-center text-xs text-zinc-600">
          保存海报分享到朋友圈，展示你的史诗成就
        </p>
      </motion.div>
    </main>
  );
}
