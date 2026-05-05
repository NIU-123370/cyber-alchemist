"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";

interface Props {
  isActive: boolean;
  level: number;
}

function GlitchLine({ delay, intensity }: { delay: number; intensity: number }) {
  const [style, setStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    const updateStyle = () => {
      const top = Math.random() * 100;
      const height = 1 + Math.random() * 3 * intensity;
      const xOffset = (Math.random() - 0.5) * 10 * intensity;
      setStyle({
        top: `${top}%`,
        height: `${height}px`,
        transform: `translateX(${xOffset}px)`,
        opacity: 0.3 + Math.random() * 0.4 * intensity,
      });
    };

    updateStyle();
    const interval = setInterval(updateStyle, 200 + Math.random() * 800);
    return () => clearInterval(interval);
  }, [intensity]);

  return (
    <motion.div
      className="absolute left-0 right-0 bg-red-500/30 pointer-events-none"
      style={style}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, style.opacity as number, 0] }}
      transition={{ duration: 0.15, delay, repeat: Infinity, repeatDelay: 1 + Math.random() * 3 }}
    />
  );
}

function ScreenTear({ intensity }: { intensity: number }) {
  const [visible, setVisible] = useState(false);
  const [tearStyle, setTearStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    const trigger = () => {
      if (Math.random() > 0.7) {
        const top = Math.random() * 80;
        const height = 5 + Math.random() * 20 * intensity;
        const xShift = (Math.random() - 0.5) * 20 * intensity;
        setTearStyle({
          top: `${top}%`,
          height: `${height}px`,
          transform: `translateX(${xShift}px)`,
        });
        setVisible(true);
        setTimeout(() => setVisible(false), 100 + Math.random() * 150);
      }
    };

    const interval = setInterval(trigger, 2000 + Math.random() * 4000);
    return () => clearInterval(interval);
  }, [intensity]);

  if (!visible) return null;

  return (
    <div
      className="absolute left-0 right-0 bg-red-900/20 pointer-events-none z-10"
      style={tearStyle}
    />
  );
}

export default function CyberpsychosisOverlay({ isActive, level }: Props) {
  const intensity = Math.min(level / 100, 1);
  const lineCount = Math.floor(2 + intensity * 4);

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-[9998]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Red vignette */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at center, transparent 40%, rgba(255,0,0,${intensity * 0.12}) 100%)`,
            }}
          />

          {/* Horizontal glitch lines */}
          {Array.from({ length: lineCount }).map((_, i) => (
            <GlitchLine key={i} delay={i * 0.3} intensity={intensity} />
          ))}

          {/* Screen tear effect */}
          <ScreenTear intensity={intensity} />

          {/* CRT distortion at high levels */}
          {intensity > 0.7 && (
            <motion.div
              className="absolute inset-0"
              style={{
                background: `repeating-linear-gradient(
                  0deg,
                  transparent 0px,
                  rgba(255,0,0,${intensity * 0.02}) 1px,
                  transparent 2px,
                  transparent 4px
                )`,
              }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 0.1, repeat: Infinity }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
