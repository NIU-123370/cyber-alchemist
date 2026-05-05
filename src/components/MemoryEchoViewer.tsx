"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getSessionId } from "@/lib/session";
import { MEMORY_ECHO_CONFIG } from "@/domain/entities/MemoryEcho";

interface Echo {
  id: number;
  sessionId: string;
  category: string;
  storyText: string;
  choiceMade: string | null;
  rewardTitle: string | null;
  rewardBackground: string | null;
  createdAt: string;
}

const CATEGORIES = ["牛马系列", "生存系列", "社交系列", "自律系列", "摆烂系列"];

export default function MemoryEchoViewer() {
  const [echoes, setEchoes] = useState<Echo[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState<string | null>(null);
  const [activeChoices, setActiveChoices] = useState<{ echoId: number; choiceA: string; choiceB: string } | null>(null);
  const [choosing, setChoosing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const sessionId = getSessionId();
      const res = await fetch(`/api/memory-echo?sessionId=${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        setEchoes(data.echoes);
        setCategoryCounts(data.categoryCounts);
      }
    } catch (err) {
      console.error("Failed to fetch memory echoes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTrigger = async (category: string) => {
    setTriggering(category);
    try {
      const sessionId = getSessionId();
      const res = await fetch("/api/memory-echo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, category }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.isNew && data.choices) {
        setActiveChoices({
          echoId: data.echo.id,
          choiceA: data.choices.choiceA,
          choiceB: data.choices.choiceB,
        });
      }
      await fetchData();
    } catch (err: any) {
      alert(err.message || "触发失败");
    } finally {
      setTriggering(null);
    }
  };

  const handleChoose = async (choiceId: string) => {
    if (!activeChoices || choosing) return;
    setChoosing(true);
    try {
      const sessionId = getSessionId();
      const res = await fetch(`/api/memory-echo/${activeChoices.echoId}/choose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, choiceId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setActiveChoices(null);
      await fetchData();
    } catch (err: any) {
      alert(err.message || "选择失败");
    } finally {
      setChoosing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center py-16">
        <div className="forge-loading mb-6">
          <div className="gear gear-1" />
          <div className="gear gear-2" />
        </div>
        <p className="text-zinc-400 font-mono text-sm">扫描记忆碎片...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {CATEGORIES.map((category) => {
        const count = categoryCounts[category] || 0;
        const required = MEMORY_ECHO_CONFIG.ACHIEVEMENTS_REQUIRED;
        const echo = echoes.find(e => e.category === category);
        const progress = Math.min(count / required, 1);
        const isUnlockable = count >= required && !echo;

        return (
          <motion.div
            key={category}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-xl border ${
              echo
                ? echo.choiceMade
                  ? "border-green-800/50 bg-green-950/10"
                  : "border-purple-800/50 bg-purple-950/10"
                : isUnlockable
                  ? "border-cyan-800/50 bg-cyan-950/10"
                  : "border-zinc-800 bg-zinc-900/30"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-mono text-zinc-300">{category}</h3>
              <span className="text-xs font-mono text-zinc-600">{count}/{required}</span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-zinc-800 rounded-full mb-3 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress * 100}%` }}
                transition={{ duration: 0.5 }}
                className={`h-full rounded-full ${
                  echo ? "bg-green-500" : isUnlockable ? "bg-cyan-500" : "bg-zinc-600"
                }`}
              />
            </div>

            {echo ? (
              <div className="space-y-3">
                <p className="text-xs text-zinc-400 leading-relaxed">{echo.storyText}</p>
                {echo.choiceMade ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-green-400 font-mono">已选择：{echo.rewardTitle}</span>
                  </div>
                ) : (
                  <button
                    onClick={() => setActiveChoices({
                      echoId: echo.id,
                      choiceA: "查看选择",
                      choiceB: "查看选择",
                    })}
                    className="text-xs text-purple-400 font-mono hover:text-purple-300 transition-colors"
                  >
                    做出选择 →
                  </button>
                )}
              </div>
            ) : isUnlockable ? (
              <button
                onClick={() => handleTrigger(category)}
                disabled={triggering === category}
                className="w-full py-2 rounded-lg bg-gradient-to-r from-purple-600/50 to-cyan-600/50 hover:from-purple-500/50 hover:to-cyan-500/50 text-sm font-mono text-zinc-200 transition-all disabled:opacity-50"
              >
                {triggering === category ? "解析中..." : "解析记忆碎片"}
              </button>
            ) : (
              <p className="text-xs text-zinc-600">
                继续炼化 {required - count} 个{category}成就以解锁
              </p>
            )}
          </motion.div>
        );
      })}

      {/* Choice modal */}
      <AnimatePresence>
        {activeChoices && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md p-6 rounded-2xl bg-cyber-bg border border-cyber-border"
            >
              <h3 className="text-lg font-mono font-bold text-center mb-4 text-zinc-200">做出你的选择</h3>
              <p className="text-xs text-zinc-500 text-center mb-6">这个选择将永久改变你的个人主页外观</p>

              <div className="space-y-3">
                {Object.values(MEMORY_ECHO_CONFIG.CHOICES).map((choice) => (
                  <button
                    key={choice.choiceId}
                    onClick={() => handleChoose(choice.choiceId)}
                    disabled={choosing}
                    className="w-full p-4 rounded-xl border border-zinc-700 bg-zinc-900/50 hover:border-zinc-500 hover:bg-zinc-800/50 transition-all text-left"
                  >
                    <p className="text-sm font-mono text-zinc-200">{choice.label}</p>
                    <p className="text-xs text-zinc-600 mt-1">奖励称号：{choice.rewardTitle}</p>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setActiveChoices(null)}
                className="w-full mt-4 py-2 text-xs text-zinc-600 hover:text-zinc-400 font-mono transition-colors"
              >
                稍后再选
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
