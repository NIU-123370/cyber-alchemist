"use client";

import Link from "next/link";

export default function LeaderboardPage() {
  return (
    <main className="min-h-screen p-4 max-w-4xl mx-auto">
      <Link href="/" className="text-sm text-zinc-400 hover:text-cyber-cyan transition-colors font-mono">
        ← 返回首页
      </Link>
      <div className="text-center py-12 text-zinc-500">此功能已移除</div>
    </main>
  );
}
