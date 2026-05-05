"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getSessionId } from "@/lib/session";
import { CYBERWARE_SLOT_LABELS, CYBERWARE_SLOT_ICONS, type SlotName } from "@/domain/entities/Cyberware";

interface SlotData {
  id: number;
  slotName: SlotName;
  equippedAchievementId: number | null;
  equippedAt: string | null;
  achievement: {
    id: number;
    name: string;
    rarity: string;
    comment: string;
    category: string;
  } | null;
}

interface BonusData {
  id: number;
  name: string;
  description: string;
  glowEffect: string;
  bonusRarity: string;
}

interface Achievement {
  id: number;
  name: string;
  rarity: string;
  comment: string;
  category: string;
}

const SLOT_POSITIONS: Record<SlotName, { top: string; left: string }> = {
  brain: { top: "8%", left: "50%" },
  eyes: { top: "18%", left: "50%" },
  heart: { top: "38%", left: "50%" },
  spine: { top: "55%", left: "50%" },
  arms: { top: "42%", left: "15%" },
};

export default function CyberwarePanel() {
  const [slots, setSlots] = useState<SlotData[]>([]);
  const [activeBonuses, setActiveBonuses] = useState<BonusData[]>([]);
  const [allBonuses, setAllBonuses] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<SlotName | null>(null);
  const [loading, setLoading] = useState(true);
  const [equipping, setEquipping] = useState(false);
  const [newBonus, setNewBonus] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const sessionId = getSessionId();
      const [cyberwareRes, galleryRes] = await Promise.all([
        fetch(`/api/cyberware?sessionId=${sessionId}`),
        fetch(`/api/gallery/${sessionId}`),
      ]);

      if (cyberwareRes.ok) {
        const data = await cyberwareRes.json();
        setSlots(data.slots);
        setActiveBonuses(data.activeBonuses);
        setAllBonuses(data.allBonuses);
      }

      if (galleryRes.ok) {
        const data = await galleryRes.json();
        setAchievements(data.achievements.filter((a: any) => !a.consumedAt && !a.isVirus));
      }
    } catch (err) {
      console.error("Failed to fetch cyberware data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEquip = async (achievementId: number) => {
    if (!selectedSlot || equipping) return;
    setEquipping(true);
    try {
      const sessionId = getSessionId();
      const res = await fetch("/api/cyberware", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, slotName: selectedSlot, achievementId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      const data = await res.json();
      if (data.newBonusTriggered) setNewBonus(true);
      setSelectedSlot(null);
      await fetchData();
    } catch (err: any) {
      alert(err.message || "装备失败");
    } finally {
      setEquipping(false);
    }
  };

  const handleUnequip = async (slotName: SlotName) => {
    try {
      const sessionId = getSessionId();
      await fetch(`/api/cyberware?sessionId=${sessionId}&slotName=${slotName}`, {
        method: "DELETE",
      });
      await fetchData();
    } catch (err) {
      console.error("Unequip failed:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center py-16">
        <div className="forge-loading mb-6">
          <div className="gear gear-1" />
          <div className="gear gear-2" />
        </div>
        <p className="text-zinc-400 font-mono text-sm">扫描义体接口...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Body diagram */}
      <div className="relative w-full max-w-xs mx-auto" style={{ height: "400px" }}>
        {/* Body outline */}
        <div className="absolute inset-0 flex items-center justify-center opacity-10">
          <div className="w-24 h-48 border-2 border-zinc-500 rounded-full" />
          <div className="absolute top-0 w-16 h-16 border-2 border-zinc-500 rounded-full" />
        </div>

        {/* Slots */}
        {(Object.keys(SLOT_POSITIONS) as SlotName[]).map((slotName) => {
          const slot = slots.find(s => s.slotName === slotName);
          const pos = SLOT_POSITIONS[slotName];
          const hasEquipped = slot?.equippedAchievementId != null;

          return (
            <motion.button
              key={slotName}
              style={{ position: "absolute", top: pos.top, left: pos.left, transform: "translate(-50%, -50%)" }}
              onClick={() => hasEquipped ? handleUnequip(slotName) : setSelectedSlot(slotName)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`w-20 h-20 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                hasEquipped
                  ? "border-cyber-cyan bg-cyber-cyan/10 shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                  : "border-zinc-700 bg-zinc-900/50 hover:border-zinc-500"
              } ${selectedSlot === slotName ? "ring-2 ring-cyber-purple" : ""}`}
            >
              <span className="text-lg">{CYBERWARE_SLOT_ICONS[slotName]}</span>
              <span className="text-xs font-mono text-zinc-400 mt-1">{CYBERWARE_SLOT_LABELS[slotName]}</span>
              {hasEquipped && slot?.achievement && (
                <span className="text-[10px] text-zinc-500 mt-0.5 line-clamp-1 max-w-[70px]">
                  {slot.achievement.name.replace(/【.+?】/, "")}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Active set bonuses */}
      {activeBonuses.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-mono text-zinc-400">激活的套装效果</h3>
          {activeBonuses.map((bonus) => (
            <motion.div
              key={bonus.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-xl border ${bonus.glowEffect} ${
                bonus.bonusRarity === "UR" ? "border-purple-500/50 bg-purple-950/20" : "border-amber-500/50 bg-amber-950/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-mono font-bold text-zinc-200">{bonus.name}</span>
                <span className="text-xs font-mono text-cyber-gold">+1 [{bonus.bonusRarity}]</span>
              </div>
              <p className="text-xs text-zinc-500 mt-1">{bonus.description}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Available set bonuses */}
      <div className="space-y-2">
        <h3 className="text-sm font-mono text-zinc-400">可解锁的套装</h3>
        {allBonuses.map((bonus: any) => {
          const isActive = activeBonuses.some(b => b.id === bonus.id);
          return (
            <div
              key={bonus.id}
              className={`p-3 rounded-lg border ${
                isActive ? "border-green-800/50 bg-green-950/20" : "border-zinc-800 bg-zinc-900/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-mono text-zinc-300">{bonus.name}</span>
                {isActive && <span className="text-xs text-green-400">已激活</span>}
              </div>
              <p className="text-xs text-zinc-600 mt-1">{bonus.description}</p>
            </div>
          );
        })}
      </div>

      {/* Achievement selector modal */}
      <AnimatePresence>
        {selectedSlot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end justify-center"
            onClick={() => setSelectedSlot(null)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[70vh] overflow-y-auto bg-cyber-bg border-t border-cyber-border rounded-t-2xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-mono text-zinc-300">
                  选择成就装备到 [{CYBERWARE_SLOT_ICONS[selectedSlot]} {CYBERWARE_SLOT_LABELS[selectedSlot]}]
                </h3>
                <button onClick={() => setSelectedSlot(null)} className="text-zinc-600 hover:text-zinc-400">✕</button>
              </div>

              {achievements.length === 0 ? (
                <p className="text-zinc-600 text-sm text-center py-8">没有可装备的成就</p>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {achievements.map((a) => (
                    <motion.button
                      key={a.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => handleEquip(a.id)}
                      disabled={equipping}
                      className="text-left p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 hover:border-zinc-600 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-zinc-500">{a.rarity}</span>
                        <span className="text-sm font-mono text-zinc-200 line-clamp-1">{a.name}</span>
                      </div>
                      <p className="text-xs text-zinc-600 mt-1 line-clamp-1">{a.comment}</p>
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New bonus notification */}
      <AnimatePresence>
        {newBonus && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
            onClick={() => setNewBonus(false)}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="p-8 rounded-2xl bg-gradient-to-br from-purple-900/50 to-cyan-900/50 border border-cyber-purple/50 text-center max-w-sm"
            >
              <p className="text-2xl mb-2">套装效果激活！</p>
              <p className="text-sm text-zinc-400">你的义体产生了共鸣...</p>
              <button
                onClick={() => setNewBonus(false)}
                className="mt-4 px-6 py-2 rounded-lg bg-cyber-purple text-white text-sm font-mono"
              >
                确认
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
