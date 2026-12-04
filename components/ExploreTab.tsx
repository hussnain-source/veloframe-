"use client";

import React, { useState, useRef, useEffect } from "react";
import { Compass, Sparkles, Check, ArrowUpRight } from "lucide-react";
import { FRAMES, FrameTier, RING_MASK_STYLE } from "../lib/veloframe";

type FilterOption = "ALL" | FrameTier;

export default function ExploreTab({
  selectedFrameId,
  onSelectFrameAndOpenStudio,
}: {
  selectedFrameId: string;
  onSelectFrameAndOpenStudio: (frameId: string) => void;
}) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>("ALL");
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const visibleCards =
    activeFilter === "ALL"
      ? FRAMES
      : FRAMES.filter((item) => item.badge === activeFilter);

  const handleUseFrame = (id: string) => {
    setAppliedId(id);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAppliedId(null), 1200);
    onSelectFrameAndOpenStudio(id);
  };

  return (
    <div className="space-y-4">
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
              type="button"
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
          const isActive = selectedFrameId === card.id;
          return (
            <div
              key={card.id}
              className={`ios-glass rounded-[28px] p-4 flex items-center justify-between gap-4 ${
                isActive ? "ring-1 ring-cyan-400/70" : ""
              }`}
            >
              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                <video
                  src={card.video}
                  autoPlay
                  loop
                  muted
                  playsInline
                  style={RING_MASK_STYLE}
                  className={`z-0 absolute inset-0 w-full h-full rounded-full object-cover border-[3px] ${card.ring}`}
                />
                <div className="w-16 h-16 rounded-full bg-black/90 border border-white/15 relative z-10 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white/40" />
                </div>
                <span
                  style={{ borderColor: card.color }}
                  className="absolute -bottom-1.5 z-20 px-2 py-0.5 rounded-full bg-black/85 border text-[9px] font-extrabold tracking-wider text-white"
                >
                  {card.badge}
                </span>
              </div>

              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white truncate">{card.name}</span>
                  {isActive && (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-[9px] font-bold text-cyan-200 shrink-0">
                      Selected
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-cyan-300/80 font-medium truncate">{card.handle}</div>
                <p className="text-[11px] text-white/65 mt-1 leading-snug">{card.note}</p>
              </div>

              <button
                type="button"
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
