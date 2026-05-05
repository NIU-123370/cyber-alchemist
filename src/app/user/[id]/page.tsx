"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { getGallery, getSession, type GalleryResponse, type SessionInfo } from "@/lib/api";
import AchievementCard from "@/components/AchievementCard";
import RarityBadge from "@/components/RarityBadge";

export default function UserProfilePage() {
  const params = useParams();
  const userId = params.id as string;
  const [data, setData] = useState<GalleryResponse | null>(null);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadData();
    }
  }, [userId]);

  async function loadData() {
    try {
      const [gallery, sessionData] = await Promise.all([
        getGallery(userId),
        getSession(userId).catch(() => null),
      ]);
      setData(gallery);
      setSession(sessionData);
    } catch (err) {
      console.error("Failed to load user profile:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen p-4 max-w-4xl mx-auto flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyber-purple border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen p-4 max-w-4xl mx-auto">
        <Link
          href="/"
          className="text-sm text-zinc-400 hover:text-cyber-cyan transition-colors font-mono"
        >
          ← 返回首页
        </Link>
        <div className="text-center py-12 text-zinc-500">用户不存在</div>
      </main>
    );
  }

  const customTitle = session?.customTitle;
  const customBackground = session?.customBackground;

  return (
    <main
      className="min-h-screen p-4 max-w-4xl mx-auto"
      style={customBackground ? { background: customBackground } : undefined}
    >
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="text-sm text-zinc-400 hover:text-cyber-cyan transition-colors font-mono"
        >
          ← 返回首页
        </Link>
        <div className="w-16" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-xl bg-cyber-card border border-cyber-border mb-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-cyber-purple/20 flex items-center justify-center text-2xl text-cyber-purple font-mono">
            {userId[0]}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-mono font-bold">
              {customTitle || session?.nickname || "行者"}
            </h1>
            {customTitle && (
              <p className="text-xs text-cyber-purple font-mono mt-0.5">
                {session?.nickname || "行者"}
              </p>
            )}
            <div className="text-sm text-zinc-500 mt-1">
              {data.stats.total} 个成就
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 mt-4">
          {(["R", "SR", "SSR", "UR"] as const).map((rarity) => (
            <div
              key={rarity}
              className="text-center p-2 rounded-lg bg-cyber-bg/50"
            >
              <RarityBadge rarity={rarity} size="sm" />
              <div className="text-lg font-mono mt-1">
                {data.stats[rarity]}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <h2 className="text-sm font-mono text-zinc-400 mb-4">成就图鉴</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.achievements.map((achievement, index) => (
          <motion.div
            key={achievement.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link href={`/result/${achievement.id}`}>
              <AchievementCard
                id={achievement.id}
                rarity={achievement.rarity}
                name={achievement.name}
                comment={achievement.comment}
                keywords={achievement.keywords}
                category={achievement.category}
                compact
              />
            </Link>
          </motion.div>
        ))}
      </div>
    </main>
  );
}
