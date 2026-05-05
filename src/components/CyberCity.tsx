"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CityData {
  totalAchievements: number;
  todayAchievements: number;
  activeUsers: number;
  rarities: { R: number; SR: number; SSR: number; UR: number };
  buildings: {
    slums: number;
    socialDistrict: number;
    disciplineTower: number;
    slackerAlley: number;
    corporateTower: number;
  };
  billboard: { id: number; name: string; nickname: string; category: string; createdAt: string }[];
}

interface Particle {
  x: number;
  y: number;
  speed: number;
  char: string;
  opacity: number;
  size: number;
}

interface Building {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  glowColor: string;
  windows: { x: number; y: number; lit: boolean; flickerSpeed: number }[];
  type: "slum" | "social" | "discipline" | "slacker" | "corporate" | "tower";
  antennaHeight?: number;
}

export default function CyberCity() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [cityData, setCityData] = useState<CityData | null>(null);
  const [currentBillboard, setCurrentBillboard] = useState(0);
  const [hoveredBuilding, setHoveredBuilding] = useState<string | null>(null);
  const buildingsRef = useRef<Building[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const timeRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });

  // Fetch city data
  const fetchCityData = useCallback(async () => {
    try {
      const res = await fetch("/api/city");
      if (res.ok) {
        const data = await res.json();
        setCityData(data);
      }
    } catch {}
  }, []);

  useEffect(() => {
    fetchCityData();
    const interval = setInterval(fetchCityData, 60000);
    return () => clearInterval(interval);
  }, [fetchCityData]);

  // Billboard rotation
  useEffect(() => {
    if (!cityData?.billboard?.length) return;
    const interval = setInterval(() => {
      setCurrentBillboard((prev) => (prev + 1) % cityData.billboard.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [cityData?.billboard?.length]);

  // Generate buildings from data
  const generateBuildings = useCallback((data: CityData, w: number, h: number): Building[] => {
    const buildings: Building[] = [];
    const groundY = h * 0.75;
    const { slums, socialDistrict, disciplineTower, slackerAlley, corporateTower } = data.buildings;

    // Helper to create windows
    const makeWindows = (bx: number, by: number, bw: number, bh: number, density: number) => {
      const windows = [];
      const winW = 4;
      const winH = 6;
      const gap = 8;
      for (let wy = by + 6; wy < by + bh - 6; wy += gap) {
        for (let wx = bx + 4; wx < bx + bw - 4; wx += gap) {
          if (Math.random() < density) {
            windows.push({
              x: wx,
              y: wy,
              lit: Math.random() > 0.3,
              flickerSpeed: 0.5 + Math.random() * 3,
            });
          }
        }
      }
      return windows;
    };

    // Slum buildings (牛马/生存) - low, dense, neon-heavy
    const slumCount = Math.min(Math.max(slums, 3), 15);
    for (let i = 0; i < slumCount; i++) {
      const bw = 20 + Math.random() * 30;
      const bh = 40 + Math.random() * 80;
      const bx = 20 + (i / slumCount) * (w * 0.4);
      const by = groundY - bh;
      buildings.push({
        x: bx, y: by, width: bw, height: bh,
        color: `hsl(${250 + Math.random() * 30}, 20%, ${8 + Math.random() * 6}%)`,
        glowColor: Math.random() > 0.5 ? "#a855f7" : "#22d3ee",
        windows: makeWindows(bx, by, bw, bh, 0.6),
        type: "slum",
      });
    }

    // Social district buildings
    const socialCount = Math.min(Math.max(socialDistrict, 2), 8);
    for (let i = 0; i < socialCount; i++) {
      const bw = 30 + Math.random() * 25;
      const bh = 60 + Math.random() * 60;
      const bx = w * 0.35 + (i / socialCount) * (w * 0.2);
      const by = groundY - bh;
      buildings.push({
        x: bx, y: by, width: bw, height: bh,
        color: `hsl(${200 + Math.random() * 20}, 25%, ${10 + Math.random() * 5}%)`,
        glowColor: "#22d3ee",
        windows: makeWindows(bx, by, bw, bh, 0.5),
        type: "social",
      });
    }

    // Discipline tower
    if (disciplineTower > 0) {
      const bh = 100 + Math.min(disciplineTower * 5, 100);
      const bx = w * 0.55;
      buildings.push({
        x: bx, y: groundY - bh, width: 40, height: bh,
        color: "hsl(45, 30%, 12%)",
        glowColor: "#f59e0b",
        windows: makeWindows(bx, groundY - bh, 40, bh, 0.7),
        type: "discipline",
        antennaHeight: 20,
      });
    }

    // Slacker alley
    const slackerCount = Math.min(Math.max(slackerAlley, 1), 6);
    for (let i = 0; i < slackerCount; i++) {
      const bw = 25 + Math.random() * 20;
      const bh = 30 + Math.random() * 40;
      const bx = w * 0.65 + (i / slackerCount) * (w * 0.15);
      const by = groundY - bh;
      buildings.push({
        x: bx, y: by, width: bw, height: bh,
        color: `hsl(${280 + Math.random() * 20}, 15%, ${8 + Math.random() * 4}%)`,
        glowColor: "#c084fc",
        windows: makeWindows(bx, by, bw, bh, 0.4),
        type: "slacker",
      });
    }

    // Corporate tower (荒坂塔) - UR-driven, tallest
    if (corporateTower > 0) {
      const bh = 150 + Math.min(corporateTower * 8, 200);
      const bx = w * 0.48;
      buildings.push({
        x: bx, y: groundY - bh, width: 50, height: bh,
        color: "hsl(270, 40%, 10%)",
        glowColor: "#a855f7",
        windows: makeWindows(bx, groundY - bh, 50, bh, 0.8),
        type: "corporate",
        antennaHeight: 30,
      });
    }

    // Sort by y for depth
    buildings.sort((a, b) => a.y - b.y);
    return buildings;
  }, []);

  // Generate data rain particles
  const generateParticles = useCallback((w: number, h: number): Particle[] => {
    const chars = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";
    return Array.from({ length: 60 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      speed: 1 + Math.random() * 3,
      char: chars[Math.floor(Math.random() * chars.length)],
      opacity: 0.1 + Math.random() * 0.4,
      size: 8 + Math.random() * 6,
    }));
  }, []);

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width;
        canvas.height = rect.height;
        if (cityData) {
          buildingsRef.current = generateBuildings(cityData, canvas.width, canvas.height);
        }
        particlesRef.current = generateParticles(canvas.width, canvas.height);
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    canvas.addEventListener("mousemove", handleMouseMove);

    // Main render loop
    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      timeRef.current += 0.016;
      const t = timeRef.current;

      // Clear
      ctx.fillStyle = "#0a0a0f";
      ctx.fillRect(0, 0, w, h);

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.75);
      skyGrad.addColorStop(0, "#050510");
      skyGrad.addColorStop(0.5, "#0a0a1a");
      skyGrad.addColorStop(1, "#12101f");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h * 0.75);

      // Distant stars
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 30; i++) {
        const sx = (i * 137.5 + t * 0.2) % w;
        const sy = (i * 97.3) % (h * 0.4);
        const blink = Math.sin(t * (1 + i * 0.3)) * 0.5 + 0.5;
        ctx.globalAlpha = blink * 0.6;
        ctx.fillRect(sx, sy, 1, 1);
      }
      ctx.globalAlpha = 1;

      // Data rain particles
      particlesRef.current.forEach((p) => {
        ctx.font = `${p.size}px monospace`;
        ctx.fillStyle = `rgba(34, 211, 238, ${p.opacity})`;
        ctx.fillText(p.char, p.x, p.y);
        p.y += p.speed;
        if (p.y > h) {
          p.y = -10;
          p.x = Math.random() * w;
          p.char = "01アイウエオカキクケコ"[Math.floor(Math.random() * 22)];
        }
      });

      // Ground
      const groundY = h * 0.75;
      const groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
      groundGrad.addColorStop(0, "#0d0d18");
      groundGrad.addColorStop(1, "#08080f");
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, groundY, w, h - groundY);

      // Ground line glow
      ctx.strokeStyle = "rgba(168, 85, 247, 0.3)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      // Draw buildings
      buildingsRef.current.forEach((b) => {
        // Building body
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.width, b.height);

        // Building outline glow
        ctx.strokeStyle = b.glowColor;
        ctx.globalAlpha = 0.2 + Math.sin(t * 2) * 0.1;
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x, b.y, b.width, b.height);
        ctx.globalAlpha = 1;

        // Windows
        b.windows.forEach((win) => {
          const flicker = Math.sin(t * win.flickerSpeed) > -0.2;
          if (win.lit && flicker) {
            const colors = ["#a855f7", "#22d3ee", "#f59e0b", "#f472b6"];
            const wColor = colors[Math.floor(Math.abs(Math.sin(win.x * 0.1 + win.y * 0.1)) * colors.length)];
            ctx.fillStyle = wColor;
            ctx.globalAlpha = 0.6 + Math.sin(t * win.flickerSpeed * 2) * 0.3;
            ctx.fillRect(win.x, win.y, 4, 6);
            // Window glow
            ctx.globalAlpha = 0.15;
            ctx.fillRect(win.x - 1, win.y - 1, 6, 8);
            ctx.globalAlpha = 1;
          } else {
            ctx.fillStyle = "#1a1a2e";
            ctx.fillRect(win.x, win.y, 4, 6);
          }
        });

        // Antenna
        if (b.antennaHeight) {
          const ax = b.x + b.width / 2;
          const ay = b.y - b.antennaHeight;
          ctx.strokeStyle = b.glowColor;
          ctx.lineWidth = 1;
          ctx.globalAlpha = 0.5;
          ctx.beginPath();
          ctx.moveTo(ax, b.y);
          ctx.lineTo(ax, ay);
          ctx.stroke();
          // Blinking light
          const blink = Math.sin(t * 3) > 0;
          if (blink) {
            ctx.fillStyle = "#ff0040";
            ctx.globalAlpha = 0.9;
            ctx.beginPath();
            ctx.arc(ax, ay, 2, 0, Math.PI * 2);
            ctx.fill();
            // Glow
            ctx.globalAlpha = 0.3;
            ctx.beginPath();
            ctx.arc(ax, ay, 6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        // Corporate tower special effects
        if (b.type === "corporate") {
          // Top glow beam
          const beamX = b.x + b.width / 2;
          const beamGrad = ctx.createLinearGradient(beamX, b.y, beamX, 0);
          beamGrad.addColorStop(0, "rgba(168, 85, 247, 0.3)");
          beamGrad.addColorStop(1, "rgba(168, 85, 247, 0)");
          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.moveTo(beamX - 5, b.y);
          ctx.lineTo(beamX - 30, 0);
          ctx.lineTo(beamX + 30, 0);
          ctx.lineTo(beamX + 5, b.y);
          ctx.fill();

          // Holographic ring
          ctx.strokeStyle = `rgba(34, 211, 238, ${0.2 + Math.sin(t * 2) * 0.15})`;
          ctx.lineWidth = 1;
          const ringY = b.y + 20 + Math.sin(t) * 5;
          ctx.beginPath();
          ctx.ellipse(beamX, ringY, b.width * 0.6, 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Neon sign on slum buildings
        if (b.type === "slum" && b.windows.length > 3) {
          const signText = ["牛马", "生存", "打工", "内卷", "社畜", "加班"][Math.floor(b.x) % 6];
          ctx.font = "8px 'Noto Sans SC', sans-serif";
          ctx.fillStyle = b.glowColor;
          ctx.globalAlpha = 0.5 + Math.sin(t * 1.5 + b.x) * 0.3;
          ctx.fillText(signText, b.x + 2, b.y + b.height - 3);
          ctx.globalAlpha = 1;
        }
      });

      // Fog at ground level
      const fogGrad = ctx.createLinearGradient(0, groundY - 20, 0, groundY + 30);
      fogGrad.addColorStop(0, "rgba(10, 10, 15, 0)");
      fogGrad.addColorStop(0.5, "rgba(10, 10, 15, 0.4)");
      fogGrad.addColorStop(1, "rgba(10, 10, 15, 0.8)");
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, groundY - 20, w, 50);

      // CRT scanline effect on canvas
      ctx.fillStyle = "rgba(0, 0, 0, 0.03)";
      for (let sy = 0; sy < h; sy += 3) {
        ctx.fillRect(0, sy, w, 1);
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouseMove);
    };
  }, [cityData, generateBuildings, generateParticles]);

  const currentMessage = cityData?.billboard?.[currentBillboard];

  return (
    <div className="relative w-full h-[500px] md:h-[600px] rounded-lg overflow-hidden border border-cyber-border">
      {/* Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Overlay UI */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top stats bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center gap-4">
            <div className="pointer-events-auto">
              <span className="text-[10px] font-mono text-zinc-500">TOTAL</span>
              <p className="text-sm font-mono text-cyber-cyan font-bold">
                {cityData?.totalAchievements?.toLocaleString() || "—"}
              </p>
            </div>
            <div className="w-px h-6 bg-zinc-800" />
            <div>
              <span className="text-[10px] font-mono text-zinc-500">TODAY</span>
              <p className="text-sm font-mono text-cyber-purple font-bold">
                {cityData?.todayAchievements || "—"}
              </p>
            </div>
            <div className="w-px h-6 bg-zinc-800" />
            <div>
              <span className="text-[10px] font-mono text-zinc-500">ACTIVE</span>
              <p className="text-sm font-mono text-cyber-gold font-bold">
                {cityData?.activeUsers || "—"}
              </p>
            </div>
          </div>

          {/* Rarity distribution mini-bar */}
          <div className="flex items-center gap-1">
            {(["R", "SR", "SSR", "UR"] as const).map((r) => {
              const count = cityData?.rarities?.[r] || 0;
              const total = cityData?.totalAchievements || 1;
              const pct = (count / total) * 100;
              const colors = { R: "#78716c", SR: "#94a3b8", SSR: "#f59e0b", UR: "#a855f7" };
              return (
                <div key={r} className="flex flex-col items-center">
                  <div className="w-8 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: colors[r] }}
                    />
                  </div>
                  <span className="text-[8px] font-mono mt-0.5" style={{ color: colors[r] }}>{r}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Billboard - UR achievement display */}
        {currentMessage && (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentMessage.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-14 left-1/2 -translate-x-1/2 max-w-md"
            >
              <div className="bg-black/70 border border-cyber-purple/30 rounded px-4 py-2 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-cyber-purple animate-pulse">● LIVE</span>
                  <span className="text-[10px] font-mono text-zinc-500">UR成就巨幕</span>
                </div>
                <p className="text-sm font-mono text-zinc-200 mt-1">
                  <span className="text-cyber-gold">【UR】</span>
                  {currentMessage.name}
                </p>
                <p className="text-[10px] font-mono text-zinc-500 mt-0.5">
                  by {currentMessage.nickname} · {currentMessage.category}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Bottom info */}
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
          <div className="text-[10px] font-mono text-zinc-600 space-y-0.5">
            <p>NIGHT_CITY://SECTOR-7G</p>
            <p className="text-zinc-700">数据每60秒刷新</p>
          </div>
          <div className="flex items-center gap-2">
            {cityData?.billboard?.map((_, i) => (
              <div
                key={i}
                className={`w-1 h-1 rounded-full transition-colors ${
                  i === currentBillboard ? "bg-cyber-purple" : "bg-zinc-700"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
