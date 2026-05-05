import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#0a0a0f",
          card: "#12121a",
          border: "#1e1e2e",
          purple: "#a855f7",
          cyan: "#22d3ee",
          gold: "#f59e0b",
          rust: "#78716c",
          neon: {
            purple: "#c084fc",
            cyan: "#67e8f9",
            pink: "#f472b6",
          },
        },
      },
      fontFamily: {
        mono: ["JetBrains Mono", "monospace"],
        body: ["Noto Sans SC", "sans-serif"],
      },
      animation: {
        "glow-pulse": "glow-pulse 2s ease-in-out infinite",
        "scan-line": "scan-line 3s linear infinite",
        "float": "float 3s ease-in-out infinite",
        "float-slow": "float 6s ease-in-out infinite",
        "shake": "shake 0.5s ease-in-out",
        "fade-in": "fade-in 0.5s ease-out",
        "slide-up": "slide-up 0.6s ease-out",
        "border-flow": "border-flow 3s linear infinite",
        "energy-pulse": "energy-pulse 2s ease-out infinite",
        "reveal-flash": "reveal-flash 0.4s ease-out forwards",
        "ring-expand": "ring-expand 0.8s ease-out forwards",
        "text-glitch": "text-glitch 4s steps(2) infinite",
      },
      keyframes: {
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 5px var(--glow-color), 0 0 10px var(--glow-color)" },
          "50%": { boxShadow: "0 0 20px var(--glow-color), 0 0 40px var(--glow-color)" },
        },
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-15px)" },
        },
        "shake": {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-5px)" },
          "75%": { transform: "translateX(5px)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "border-flow": {
          "0%": { backgroundPosition: "0% 0%" },
          "50%": { backgroundPosition: "100% 100%" },
          "100%": { backgroundPosition: "0% 0%" },
        },
        "energy-pulse": {
          "0%": { transform: "scale(1)", opacity: "0.6" },
          "100%": { transform: "scale(1.15)", opacity: "0" },
        },
        "reveal-flash": {
          "0%": { opacity: "1" },
          "100%": { opacity: "0" },
        },
        "ring-expand": {
          "0%": { transform: "scale(0.5)", opacity: "1" },
          "100%": { transform: "scale(4)", opacity: "0" },
        },
        "text-glitch": {
          "0%, 95%, 100%": { opacity: "0", transform: "translate(0)" },
          "96%": { opacity: "0.6", transform: "translate(-2px, 1px)" },
          "97%": { opacity: "0" },
          "98%": { opacity: "0.4", transform: "translate(2px, -1px)" },
          "99%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
