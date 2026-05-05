"use client";

interface RarityBadgeProps {
  rarity: "R" | "SR" | "SSR" | "UR";
  size?: "sm" | "md" | "lg";
}

const rarityConfig = {
  R: {
    label: "R",
    name: "青铜齿轮",
    bg: "bg-stone-800/80",
    border: "border-stone-600",
    text: "text-stone-400",
    glow: "",
    textGlow: "",
  },
  SR: {
    label: "SR",
    name: "白银机甲",
    bg: "bg-slate-800/80",
    border: "border-slate-400/80",
    text: "text-slate-300",
    glow: "shadow-[0_0_12px_rgba(148,163,184,0.35)]",
    textGlow: "",
  },
  SSR: {
    label: "SSR",
    name: "黄金圣器",
    bg: "bg-gradient-to-r from-amber-900/80 to-yellow-900/60",
    border: "border-amber-400/80",
    text: "text-amber-300",
    glow: "shadow-[0_0_18px_rgba(245,158,11,0.45)]",
    textGlow: "drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]",
  },
  UR: {
    label: "UR",
    name: "赛博神谕",
    bg: "bg-gradient-to-r from-purple-900/80 to-cyan-900/60",
    border: "border-purple-400/80",
    text: "text-purple-300",
    glow: "shadow-[0_0_25px_rgba(168,85,247,0.5),0_0_50px_rgba(34,211,238,0.2)]",
    textGlow: "drop-shadow-[0_0_8px_rgba(168,85,247,0.6)]",
  },
};

export default function RarityBadge({ rarity, size = "md" }: RarityBadgeProps) {
  const config = rarityConfig[rarity];
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-1.5 text-base",
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1 rounded border font-mono font-bold
        ${config.bg} ${config.border} ${config.text} ${config.glow}
        ${sizeClasses[size]}
        transition-shadow duration-300
      `}
      style={config.textGlow ? { filter: config.textGlow } : undefined}
    >
      <span className="tracking-wider">{config.label}</span>
      <span className="opacity-60 text-xs hidden sm:inline">{config.name}</span>
    </span>
  );
}
