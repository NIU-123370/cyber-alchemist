import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "赛博成就炼金器 | 把日常苟且炼成史诗成就",
  description:
    "把你的日常苟且炼成赛博朋克风的史诗成就，截图分享到朋友圈，让所有人知道你今天有多了不起。",
  openGraph: {
    title: "赛博成就炼金器",
    description: "今天你又达成了什么史诗成就？",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-cyber-bg text-zinc-200 noise-bg">
        <div className="scanline-overlay" />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
