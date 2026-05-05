"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getMarketData, rewriteAchievement, getGallery, MarketTrend } from "@/lib/api";
import { getSessionId } from "@/lib/session";

interface MarketData {
  trends: MarketTrend[];
  lastUpdated: string;
}

export default function BlackMarket() {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [rewriting, setRewriting] = useState<number | null>(null);
  const [rewriteResult, setRewriteResult] = useState<any>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [showRewritePanel, setShowRewritePanel] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [market, gallery] = await Promise.all([
        getMarketData(),
        getGallery(getSessionId()),
      ]);
      setMarketData(market);
      setAchievements(gallery.achievements.filter((a: any) =>
        !a.is_virus && (a.rarity === "R" || a.rarity === "SR") && !a.consumed_at
      ));
    } catch {} finally {
      setLoading(false);
    }
  };

  const handleRewrite = async (achievementId: number) => {
    setRewriting(achievementId);
    try {
      const result = await rewriteAchievement(getSessionId(), achievementId);
      setRewriteResult(result);
      fetchData(); // Refresh
    } catch (err: any) {
      setRewriteResult({ success: false, message: err.message });
    } finally {
      setRewriting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xs font-mono text-zinc-500">连接暗网市场...</div>
      </div>
    );
  }

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      "牛马系列": "⚙️",
      "生存系列": "🔋",
      "社交系列": "💬",
      "自律系列": "⚡",
      "摆烂系列": "🌙",
    };
    return icons[category] || "📦";
  };

  return (
    <div className="space-y-6">
      {/* Market Prices */}
      <div className="bg-cyber-card border border-cyber-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-cyber-border flex items-center justify-between">
          <h3 className="text-sm font-mono text-zinc-300">实时行情</h3>
          <span className="text-[10px] text-zinc-600">
            更新于 {marketData ? new Date(marketData.lastUpdated).toLocaleTimeString("zh-CN") : "—"}
          </span>
        </div>
        <div className="divide-y divide-cyber-border">
          {marketData?.trends.map((trend) => (
            <motion.div
              key={trend.category}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-4 py-3 flex items-center justify-between hover:bg-cyber-bg/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{getCategoryIcon(trend.category)}</span>
                <div>
                  <p className="text-sm font-mono text-zinc-200">{trend.category}</p>
                  <p className="text-[10px] text-zinc-600">
                    今日 {trend.achievementCount} · 周均 {trend.weekAvg}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-mono font-bold text-cyber-gold">
                  {trend.currentPrice.toFixed(1)}
                </p>
                <p className={`text-[10px] font-mono ${
                  trend.trend === "up" ? "text-green-400" :
                  trend.trend === "down" ? "text-red-400" :
                  "text-zinc-600"
                }`}>
                  {trend.trend === "up" ? "▲" : trend.trend === "down" ? "▼" : "─"}{" "}
                  {Math.abs(trend.priceChange).toFixed(1)}%
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* 牛马指数 */}
      <div className="bg-cyber-card border border-cyber-border rounded-lg p-4">
        <h3 className="text-sm font-mono text-zinc-300 mb-3">牛马指数</h3>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            {(() => {
              const nmTrend = marketData?.trends.find((t) => t.category === "牛马系列");
              const zlTrend = marketData?.trends.find((t) => t.category === "自律系列");
              const nmCount = nmTrend?.achievementCount || 0;
              const zlCount = zlTrend?.achievementCount || 0;
              const ratio = nmCount > 0 && zlCount > 0 ? nmCount / zlCount : nmCount > 0 ? 999 : 0;
              return (
                <>
                  <p className="text-2xl font-mono font-bold text-cyber-purple">
                    {ratio === 0 ? "—" : ratio.toFixed(1)}
                  </p>
                  <p className="text-[10px] text-zinc-600">
                    牛马 {nmCount} vs 自律 {zlCount}
                  </p>
                  <p className="text-[10px] text-zinc-700 mt-1">
                    {ratio > 3 ? "加班狂潮中，自律成就价值飙升！" :
                     ratio > 1 ? "牛马略多于自律，市场趋于平衡" :
                     ratio === 0 ? "今日无数据" :
                     "自律行者占优，摆烂成就看涨"}
                  </p>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Rewrite Section */}
      <div className="bg-cyber-card border border-cyber-border rounded-lg overflow-hidden">
        <button
          onClick={() => setShowRewritePanel(!showRewritePanel)}
          className="w-full px-4 py-3 flex items-center justify-between hover:bg-cyber-bg/30 transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="text-sm">🔄</span>
            <h3 className="text-sm font-mono text-zinc-300">成就洗白工坊</h3>
          </div>
          <span className="text-[10px] text-zinc-600">
            消耗 100 情绪点 · {showRewritePanel ? "收起" : "展开"}
          </span>
        </button>

        <AnimatePresence>
          {showRewritePanel && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-3">
                <p className="text-xs text-zinc-500">
                  将负能量成就改写为含义完全相反的正面成就，赚取差价
                </p>

                {achievements.length === 0 ? (
                  <p className="text-xs text-zinc-600 text-center py-4">
                    没有可改写的 R/SR 成就
                  </p>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {achievements.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between bg-cyber-bg/30 rounded px-3 py-2"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-mono text-zinc-300 truncate">{a.name}</p>
                          <p className="text-[10px] text-zinc-600">{a.rarity} · {a.category}</p>
                        </div>
                        <button
                          onClick={() => handleRewrite(a.id)}
                          disabled={rewriting === a.id}
                          className="ml-3 px-3 py-1 text-[10px] font-mono bg-purple-900/30 border border-purple-800/30 rounded text-purple-400 hover:bg-purple-900/50 transition-colors disabled:opacity-50"
                        >
                          {rewriting === a.id ? "改写中..." : "洗白"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Rewrite Result Modal */}
      <AnimatePresence>
        {rewriteResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
            onClick={() => setRewriteResult(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-cyber-card border border-cyber-purple/30 rounded-lg p-6 max-w-sm mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              {rewriteResult.success ? (
                <>
                  <div className="text-center mb-4">
                    <div className="text-3xl mb-2">✨</div>
                    <h3 className="font-mono text-sm text-cyber-purple">洗白成功</h3>
                  </div>
                  <div className="bg-cyber-bg/50 rounded p-4 border border-cyber-border">
                    <p className="text-xs text-zinc-500 mb-1">新成就</p>
                    <p className="text-sm font-mono text-zinc-200">{rewriteResult.newAchievement?.name}</p>
                    <p className="text-xs text-zinc-400 mt-1">{rewriteResult.newAchievement?.comment}</p>
                  </div>
                  <p className="text-xs text-center text-zinc-500 mt-3">{rewriteResult.message}</p>
                </>
              ) : (
                <div className="text-center">
                  <div className="text-3xl mb-2">❌</div>
                  <p className="text-sm text-red-400">{rewriteResult.message}</p>
                </div>
              )}
              <button
                onClick={() => setRewriteResult(null)}
                className="w-full mt-4 py-2 text-xs font-mono text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                关闭
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
