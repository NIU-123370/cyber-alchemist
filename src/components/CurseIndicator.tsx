"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getSessionId } from "@/lib/session";
import CurseCureModal from "./CurseCureModal";

interface CurseState {
  activeCurse: string | null;
  curseRemainingForges: number;
  viruses: {
    id: number;
    curseText: string;
    curseDuration: number;
    cured: boolean;
  }[];
}

export default function CurseIndicator() {
  const [curseState, setCurseState] = useState<CurseState | null>(null);
  const [showCureModal, setShowCureModal] = useState(false);

  useEffect(() => {
    const checkCurse = async () => {
      try {
        const sessionId = getSessionId();
        const res = await fetch(`/api/curse?sessionId=${sessionId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.curseRemainingForges > 0 || data.viruses.some((v: any) => !v.cured)) {
            setCurseState(data);
          } else {
            setCurseState(null);
          }
        }
      } catch {}
    };
    checkCurse();
    const interval = setInterval(checkCurse, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!curseState || curseState.curseRemainingForges <= 0) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-4 right-4 z-40"
      >
        <button
          onClick={() => setShowCureModal(true)}
          className="p-3 rounded-xl bg-red-950/80 border border-red-800/50 backdrop-blur-md shadow-[0_0_20px_rgba(239,68,68,0.2)] hover:shadow-[0_0_30px_rgba(239,68,68,0.3)] transition-all"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg animate-pulse">病毒</span>
            <div className="text-left">
              <p className="text-xs font-mono text-red-400">赛博病毒</p>
              <p className="text-[10px] text-red-300/60">
                剩余 {curseState.curseRemainingForges} 次炼化受影响
              </p>
            </div>
          </div>
        </button>
      </motion.div>

      <AnimatePresence>
        {showCureModal && (
          <CurseCureModal
            curseState={curseState}
            onClose={() => setShowCureModal(false)}
            onCured={() => {
              setCurseState(null);
              setShowCureModal(false);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
