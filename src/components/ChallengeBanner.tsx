"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getSessionId } from "@/lib/session";

interface Challenge {
  id: number;
  title: string;
  description: string;
  themeKeywords: string[];
  bonusRarity: string;
  startDate: string;
  endDate: string;
  participantCount: number;
}

interface VotingEntry {
  achievementId: number;
  name: string;
  sessionId: string;
  nickname: string;
  voteCount: number;
}

export default function ChallengeBanner() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [votingLeaderboard, setVotingLeaderboard] = useState<VotingEntry[]>([]);
  const [isDarknetHours, setIsDarknetHours] = useState(false);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState<number | null>(null);

  useEffect(() => {
    fetchChallenge();
  }, []);

  const fetchChallenge = async () => {
    try {
      const res = await fetch("/api/challenges/active");
      if (res.ok) {
        const data = await res.json();
        setChallenge(data.challenge);
        setVotingLeaderboard(data.votingLeaderboard || []);
        setIsDarknetHours(data.isDarknetHours || false);
      }
    } catch {} finally {
      setLoading(false);
    }
  };

  const handleVote = async (achievementId: number) => {
    if (!challenge) return;
    setVoting(achievementId);
    try {
      const sessionId = getSessionId();
      const res = await fetch("/api/challenges/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          challengeId: challenge.id,
          achievementId,
        }),
      });
      if (res.ok) {
        await fetchChallenge();
      }
    } catch {} finally {
      setVoting(null);
    }
  };

  if (loading || !challenge) return null;

  const daysLeft = Math.max(0, Math.ceil(
    (new Date(challenge.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  ));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border p-5 space-y-4 ${
        isDarknetHours
          ? "border-red-800/50 bg-red-950/10 darknet-border"
          : "border-cyber-border bg-cyber-card"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-mono px-2 py-0.5 rounded ${
              isDarknetHours
                ? "bg-red-900/50 text-red-400"
                : "bg-purple-900/50 text-purple-400"
            }`}>
              {isDarknetHours ? "暗网悬赏令" : "悬赏令"}
            </span>
            {isDarknetHours && (
              <span className="text-xs text-red-500 font-mono animate-pulse">
                暗网时间
              </span>
            )}
          </div>
          <h3 className="font-mono font-bold text-zinc-200">{challenge.title}</h3>
        </div>
        <div className="text-right">
          <p className="text-xs text-zinc-500 font-mono">剩余</p>
          <p className="text-lg font-mono font-bold text-cyber-cyan">{daysLeft}d</p>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-zinc-400">{challenge.description}</p>

      {/* Theme keywords */}
      <div className="flex flex-wrap gap-1.5">
        {challenge.themeKeywords.map((kw) => (
          <span
            key={kw}
            className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500 border border-zinc-700"
          >
            #{kw}
          </span>
        ))}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-zinc-500">
        <span>加成稀有度: <span className="text-cyber-gold">{challenge.bonusRarity}</span></span>
        <span>参与人数: <span className="text-zinc-300">{challenge.participantCount}</span></span>
      </div>

      {/* Voting leaderboard */}
      {votingLeaderboard.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-mono text-zinc-500">投票排行</p>
          <div className="space-y-1.5">
            {votingLeaderboard.slice(0, 5).map((entry, i) => (
              <div
                key={entry.achievementId}
                className="flex items-center justify-between p-2 rounded-lg bg-zinc-900/50"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-zinc-600 w-4">{i + 1}</span>
                  <div>
                    <p className="text-xs text-zinc-300 line-clamp-1">{entry.name}</p>
                    <p className="text-xs text-zinc-600">{entry.nickname}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-cyber-cyan">{entry.voteCount}票</span>
                  {entry.sessionId !== getSessionId() && (
                    <button
                      onClick={() => handleVote(entry.achievementId)}
                      disabled={voting === entry.achievementId}
                      className="text-xs px-2 py-0.5 rounded bg-cyber-purple/20 text-cyber-purple hover:bg-cyber-purple/30 transition-colors disabled:opacity-50"
                    >
                      {voting === entry.achievementId ? "..." : "投票"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
