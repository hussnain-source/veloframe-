"use client";

import React, { useState } from "react";
import { Compass, Check, ArrowUpRight } from "lucide-react";

const SHOWCASE_FRAMES = [
  { id: "cyber", title: "Cyber Neon", tag: "LIVE", handle: "@CYBER_RING", ring: "border-cyan-400 shadow-[0_0_20px_#22d3ee]", color: "#22d3ee", note: "Clean neon ring for portraits" },
  { id: "mythic", title: "Conqueror Gold", tag: "PRO", handle: "@GOLD_CROWN", ring: "border-amber-400 shadow-[0_0_20px_#fbbf24]", color: "#fbbf24", note: "Warm gold ring for premium look" },
  { id: "inferno", title: "Hellfire Ring", tag: "HOT", handle: "@BLAZE_CORE", ring: "border-rose-500 shadow-[0_0_20px_#f43f5e]", color: "#f43f5e", note: "Bold red ring with strong glow" },
  { id: "void", title: "Phantom Purple", tag: "VIP", handle: "@VOID_PULSE", ring: "border-purple-400 shadow-[0_0_20px_#c084fc]", color: "#c084fc", note: "Violet ring for a moody vibe" },
];

export default function ExploreTab({
  onSelectFrameAndOpenStudio,
}: {
  onSelectFrameAndOpenStudio?: (frameId: string) => void;
}) {
  const [activeFilter, setActiveFilter] = useState<"ALL" | "LIVE" | "PRO" | "HOT" | "VIP">("ALL");
  const [appliedId, setAppliedId] = useState<string | null>(null);

  const visibleCards =
    activeFilter === "ALL"
      ? SHOWCASE_FRAMES
      : SHOWCASE_FRAMES.filter((item) => item.tag === activeFilter);

  const handleUseFrame = (id: string) => {
    setAppliedId(id);
    onSelectFrameAndOpenStudio?.(id);
    setTimeout(() => setAppliedId(null), 1500);
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-300" />
            <h2 className="text-sm font-bold text-white">Explore Frame Styles</h2>
          </div>
          <span className="ios-glass-btn px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white/75">
            {visibleCards.length} Frames
          </span>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {(["ALL", "LIVE", "PRO", "HOT", "VIP"] as const).map((tier) => (
            <button
              key={tier}
              onClick={() => setActiveFilter(tier)}
              className={`ios-glass-btn px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 ${
                activeFilter === tier
                  ? "ring-1 ring-cyan-400 text-cyan-200 bg-white/15"
                  : "text-white/70"
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5">
        {visibleCards.map((card) => {
          const isApplied = appliedId === card.id;
          return (
            <div
              key={card.id}
              className="ios-glass rounded-[28px] p-4 flex items-center justify-between gap-4"
            >
              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                <div
                  style={{ borderColor: card.color, boxShadow: `0 0 20px ${card.color}55` }}
                  className="absolute inset-0 rounded-full border-[3px] bg-black/30"
                />
                <div className="w-14 h-14 rounded-full bg-black/70 border border-white/10 relative z-10" />
                <span
                  style={{ borderColor: card.color }}
                  className="absolute -bottom-1.5 z-20 px-2 py-0.5 rounded-full bg-black/85 border text-[9px] font-extrabold tracking-wider text-white"
                >
                  {card.tag}
                </span>
              </div>

              <div className="flex-1 min-w-0 text-left">
                <div className="text-sm font-bold text-white truncate">{card.title}</div>
                <div className="text-[11px] text-cyan-300/80 font-medium truncate">{card.handle}</div>
                <p className="text-[11px] text-white/65 mt-1 leading-snug">{card.note}</p>
              </div>

              <button
                onClick={() => handleUseFrame(card.id)}
                className="ios-glass-btn px-3 py-2.5 rounded-2xl text-[11px] font-extrabold text-white flex items-center gap-1 shrink-0"
              >
                {isApplied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Ready
                  </>
                ) : (
                  <>
                    Use <ArrowUpRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
