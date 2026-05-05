"use client";

import Gallery from "@/components/Gallery";
import Link from "next/link";

export default function GalleryPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-cyber-border bg-cyber-bg/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              ← 返回
            </Link>
            <div className="w-px h-4 bg-zinc-800" />
            <h1 className="font-mono font-bold text-sm tracking-wider">
              🏛️ 成就图鉴
            </h1>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Gallery />
      </div>
    </main>
  );
}
