"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import RarityBadge from "./RarityBadge";

interface AchievementCardProps {
  id?: number;
  rarity: "R" | "SR" | "SSR" | "UR";
  name: string;
  comment: string;
  keywords?: string[];
  category?: string;
  inputText?: string;
  compact?: boolean;
  onClick?: () => void;
  mutated?: boolean;
  revealFlash?: boolean;
}

const rarityGlows = {
  R: "",
  SR: "glow-sr",
  SSR: "glow-ssr",
  UR: "glow-ur",
};

const rarityBorderClass = {
  R: "border border-stone-600/50",
  SR: "border-animated border-sr",
  SSR: "border-animated border-ssr",
  UR: "border-animated border-ur",
};

const rarityTitleGlow = {
  R: "",
  SR: "",
  SSR: "title-glow-ssr",
  UR: "title-glow-ur",
};

const rarityKeywordStyle: Record<string, string> = {
  R: "bg-zinc-800 text-zinc-500 border border-zinc-700",
  SR: "bg-slate-800/60 text-slate-400 border border-slate-600/40",
  SSR: "bg-amber-900/40 text-amber-400 border border-amber-700/40",
  UR: "bg-purple-900/40 text-purple-300 border border-purple-600/40 shadow-[0_0_8px_rgba(168,85,247,0.2)]",
};

const categoryIcons: Record<string, string> = {
  "牛马系列": "⚙️",
  "生存系列": "🔋",
  "社交系列": "💬",
  "自律系列": "⚡",
  "摆烂系列": "🌙",
};

export default function AchievementCard({
  rarity,
  name,
  comment,
  keywords = [],
  category,
  compact = false,
  onClick,
  mutated = false,
  revealFlash = false,
}: AchievementCardProps) {
  const [showFlash, setShowFlash] = useState(revealFlash);
  const [showRing, setShowRing] = useState(revealFlash);

  const match = name.match(/【(.+?)】(.+)/);
  const series = match ? match[1] : "";
  const title = match ? match[2] : name;

  const isAnimatedBorder = rarity !== "R";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5, rotate: -3 }}
      animate={mutated ? {
        opacity: 1,
        scale: 1,
        rotate: 0,
        x: [0, -2, 3, -1, 0],
      } : {
        opacity: 1,
        scale: 1,
        rotate: 0,
      }}
      transition={mutated
        ? {
            duration: 0.6,
            type: "spring",
            stiffness: 200,
            damping: 15,
            x: { duration: 0.3, repeat: Infinity, repeatDelay: 2 },
          }
        : {
            duration: 0.6,
            type: "spring",
            stiffness: 200,
            damping: 15,
          }
      }
      whileHover={onClick ? {
        scale: 1.03,
        y: -4,
        transition: { duration: 0.2 },
      } : undefined}
      onAnimationComplete={() => {
        if (revealFlash) {
          setTimeout(() => setShowFlash(false), 400);
          setTimeout(() => setShowRing(false), 800);
        }
      }}
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-xl backdrop-blur-sm
        bg-cyber-card/90 ${rarityGlows[rarity]}
        ${onClick ? "cursor-pointer" : ""}
        ${compact ? "p-4" : "p-6"}
        ${mutated ? "border border-red-800/50 glitch-active" : ""}
        ${isAnimatedBorder && !mutated ? rarityBorderClass[rarity] : ""}
        ${!isAnimatedBorder && !mutated ? "border border-stone-600/50" : ""}
        group
      `}
    >
      {/* Reveal flash overlay */}
      <AnimatePresence>
        {showFlash && (rarity === "SSR" || rarity === "UR") && (
          <div className="reveal-flash" />
        )}
      </AnimatePresence>

      {/* Ring expand on reveal */}
      <AnimatePresence>
        {showRing && (rarity === "SR" || rarity === "SSR" || rarity === "UR") && (
          <>
            <div className="ring-expand" style={{ borderColor: rarity === "SSR" ? "#f59e0b" : rarity === "UR" ? "#a855f7" : "#94a3b8" }} />
            {rarity === "UR" && <div className="ring-expand" style={{ borderColor: "#22d3ee", animationDelay: "0.15s" }} />}
          </>
        )}
      </AnimatePresence>

      {/* Holographic overlay for UR */}
      {rarity === "UR" && !mutated && (
        <div className="absolute inset-0 holographic opacity-30 pointer-events-none rounded-xl" />
      )}

      {/* Void overlay for mutated */}
      {mutated && (
        <div className="absolute inset-0 bg-gradient-to-br from-red-950/20 to-purple-950/20 pointer-events-none rounded-xl" />
      )}

      {/* Category icon with float animation */}
      {category && (
        <div className={`absolute top-3 right-3 text-2xl opacity-30 ${rarity !== "R" ? "animate-float-slow" : ""}`}>
          {categoryIcons[category] || "🔮"}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <RarityBadge rarity={rarity} />
      </div>

      {/* Series tag */}
      {series && (
        <div className="text-xs text-zinc-500 font-mono mb-1 tracking-wider">
          【{series}】
        </div>
      )}

      {/* Title */}
      <h3
        className={`
          font-bold font-mono leading-tight mb-3
          ${compact ? "text-base" : "text-xl"}
          ${rarity === "UR" ? "text-purple-300 title-glow-ur" : ""}
          ${rarity === "SSR" ? "text-amber-300 title-glow-ssr" : ""}
          ${rarity === "SR" ? "text-slate-200" : ""}
          ${rarity === "R" ? "text-zinc-300" : ""}
          ${rarity === "UR" ? "text-glitch" : ""}
        `}
        data-text={title}
      >
        {title}
      </h3>

      {/* Comment */}
      <p
        className={`
          text-zinc-400 leading-relaxed
          ${compact ? "text-xs line-clamp-2" : "text-sm"}
        `}
      >
        {comment}
      </p>

      {/* Keywords — rarity-colored */}
      {keywords.length > 0 && !compact && (
        <div className="flex flex-wrap gap-1.5 mt-4">
          {keywords.map((kw) => (
            <span
              key={kw}
              className={`text-xs px-2 py-0.5 rounded-full ${rarityKeywordStyle[rarity]}`}
            >
              #{kw}
            </span>
          ))}
        </div>
      )}

      {/* Corner decorations — rarity-colored */}
      <div className={`absolute top-0 left-0 w-4 h-4 border-t border-l ${rarity === "UR" ? "border-purple-500/40" : rarity === "SSR" ? "border-amber-500/40" : rarity === "SR" ? "border-slate-400/30" : "border-zinc-600/30"}`} />
      <div className={`absolute top-0 right-0 w-4 h-4 border-t border-r ${rarity === "UR" ? "border-purple-500/40" : rarity === "SSR" ? "border-amber-500/40" : rarity === "SR" ? "border-slate-400/30" : "border-zinc-600/30"}`} />
      <div className={`absolute bottom-0 left-0 w-4 h-4 border-b border-l ${rarity === "UR" ? "border-cyan-500/40" : rarity === "SSR" ? "border-amber-500/40" : rarity === "SR" ? "border-slate-400/30" : "border-zinc-600/30"}`} />
      <div className={`absolute bottom-0 right-0 w-4 h-4 border-b border-r ${rarity === "UR" ? "border-cyan-500/40" : rarity === "SSR" ? "border-amber-500/40" : rarity === "SR" ? "border-slate-400/30" : "border-zinc-600/30"}`} />

      {/* Hover glow enhancement — CSS driven via group */}
      <div className={`
        absolute inset-0 rounded-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300
        ${rarity === "UR" ? "shadow-[inset_0_0_40px_rgba(168,85,247,0.15)]" : ""}
        ${rarity === "SSR" ? "shadow-[inset_0_0_30px_rgba(245,158,11,0.1)]" : ""}
        ${rarity === "SR" ? "shadow-[inset_0_0_20px_rgba(148,163,184,0.08)]" : ""}
      `} />
    </motion.div>
  );
}
