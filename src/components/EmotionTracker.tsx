"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getEmotions, type EmotionTrend, type EmotionStats } from "@/lib/api";
import { getSessionId } from "@/lib/session";

const EMOTION_LABELS: Record<string, { label: string; color: string }> = {
  happy: { label: "开心", color: "#22c55e" },
  proud: { label: "自豪", color: "#a855f7" },
  calm: { label: "平静", color: "#3b82f6" },
  neutral: { label: "中性", color: "#71717a" },
  tired: { label: "疲惫", color: "#f59e0b" },
  anxious: { label: "焦虑", color: "#f97316" },
  sad: { label: "难过", color: "#6366f1" },
  angry: { label: "愤怒", color: "#ef4444" },
};

function getScoreColor(score: number): string {
  if (score >= 0.5) return "#22c55e";
  if (score >= 0.2) return "#3b82f6";
  if (score >= -0.2) return "#71717a";
  if (score >= -0.5) return "#f59e0b";
  return "#ef4444";
}

export default function EmotionTracker() {
  const [trend, setTrend] = useState<EmotionTrend[]>([]);
  const [stats, setStats] = useState<EmotionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadEmotions();
  }, [days]);

  async function loadEmotions() {
    try {
      const sessionId = getSessionId();
      const data = await getEmotions(sessionId, days);
      setTrend(data.dailyTrend);
      setStats(data.stats);
    } catch (err) {
      console.error("Failed to load emotions:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-6 h-6 border-2 border-cyber-purple border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const maxScore = Math.max(...trend.map((t) => Math.abs(t.avgScore)), 1);

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      {stats && stats.totalRecords > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg bg-cyber-card border border-cyber-border text-center">
            <div className="text-xs text-zinc-500">平均情绪</div>
            <div
              className="text-lg font-mono font-bold mt-1"
              style={{ color: getScoreColor(stats.avgScore) }}
            >
              {stats.avgScore > 0 ? "+" : ""}
              {stats.avgScore.toFixed(2)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-cyber-card border border-cyber-border text-center">
            <div className="text-xs text-zinc-500">最高情绪</div>
            <div className="text-lg font-mono font-bold mt-1 text-green-400">
              +{stats.maxScore.toFixed(2)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-cyber-card border border-cyber-border text-center">
            <div className="text-xs text-zinc-500">最低情绪</div>
            <div className="text-lg font-mono font-bold mt-1 text-red-400">
              {stats.minScore.toFixed(2)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-cyber-card border border-cyber-border text-center">
            <div className="text-xs text-zinc-500">主导情绪</div>
            <div className="text-lg font-mono font-bold mt-1 text-cyber-cyan">
              {EMOTION_LABELS[stats.dominantEmotion]?.label || stats.dominantEmotion}
            </div>
          </div>
        </div>
      )}

      {/* Time range selector */}
      <div className="flex gap-2">
        {[
          { value: 7, label: "7天" },
          { value: 14, label: "14天" },
          { value: 30, label: "30天" },
        ].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setDays(opt.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
              days === opt.value
                ? "bg-cyber-purple/20 text-cyber-purple border border-cyber-purple/30"
                : "bg-cyber-card text-zinc-500 border border-cyber-border hover:text-zinc-300"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      {trend.length === 0 ? (
        <div className="text-center py-8 text-zinc-600 text-sm">
          暂无情绪数据，炼化成就后自动生成
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-cyber-card border border-cyber-border">
          <h3 className="text-xs text-zinc-500 font-mono mb-4">情绪趋势</h3>
          <div className="relative h-40">
            {/* Y axis labels */}
            <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-zinc-600 w-8">
              <span>+1</span>
              <span>0</span>
              <span>-1</span>
            </div>

            {/* Chart area */}
            <div className="ml-10 h-full flex items-end gap-1">
              {trend.map((point, i) => {
                const normalizedHeight =
                  ((point.avgScore + maxScore) / (2 * maxScore)) * 100;
                return (
                  <motion.div
                    key={point.date}
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(5, normalizedHeight)}%` }}
                    transition={{ duration: 0.5, delay: i * 0.05 }}
                    className="flex-1 rounded-t-sm min-w-[4px]"
                    style={{
                      backgroundColor: getScoreColor(point.avgScore),
                      opacity: 0.8,
                    }}
                    title={`${new Date(point.date).toLocaleDateString("zh-CN")}: ${point.avgScore.toFixed(2)} (${point.count}条)`}
                  />
                );
              })}
            </div>
          </div>

          {/* X axis labels */}
          <div className="ml-10 mt-2 flex justify-between text-xs text-zinc-600">
            <span>
              {trend[0] && new Date(trend[0].date).toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" })}
            </span>
            <span>
              {trend[trend.length - 1] && new Date(trend[trend.length - 1].date).toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" })}
            </span>
          </div>
        </div>
      )}

      {stats && stats.totalRecords === 0 && (
        <p className="text-center text-xs text-zinc-600">
          炼化成就时会自动记录情绪数据
        </p>
      )}
    </div>
  );
}
