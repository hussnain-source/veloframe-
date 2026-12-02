"use client";

import React, { useState, useEffect } from "react";
import { Link2, Check, ExternalLink } from "lucide-react";

type PlatformItem = {
  id: string;
  name: string;
  subtitle: string;
  accent: string;
};

const PLATFORMS: PlatformItem[] = [
  { id: "instagram", name: "Instagram", subtitle: "Live avatar & bio card", accent: "text-pink-300" },
  { id: "snapchat", name: "Snapchat", subtitle: "Quick profile loop", accent: "text-amber-300" },
  { id: "whatsapp", name: "WhatsApp", subtitle: "Profile photo & status", accent: "text-emerald-300" },
  { id: "facebook", name: "Facebook", subtitle: "Profile frame & link", accent: "text-sky-300" },
  { id: "discord", name: "Discord", subtitle: "Creator & studio handle", accent: "text-indigo-300" },
];

const STORAGE_KEY = "veloframe_connected_platforms_v1";

export default function ConnectTab({ username }: { username: string }) {
  const [connected, setConnected] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setConnected(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors on restricted browsers
    }
  }, []);

  const togglePlatform = (id: string) => {
    setConnected((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const activeCount = Object.values(connected).filter(Boolean).length;

  return (
    <div className="space-y-4 pb-24">
      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-cyan-300" />
            <h2 className="text-sm font-bold text-white">Connected Channels</h2>
          </div>
          <span className="ios-glass-btn px-2.5 py-0.5 rounded-full text-[10px] font-bold text-cyan-200">
            {activeCount} Active
          </span>
        </div>
        <p className="text-xs text-white/65">
          Link social destinations for @{username} so your bio card and exported loops are ready to share.
        </p>
      </div>

      <div className="space-y-3">
        {PLATFORMS.map((item) => {
          const isLinked = Boolean(connected[item.id]);
          return (
            <div
              key={item.id}
              className="ios-glass rounded-[24px] p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className={`text-sm font-bold truncate ${item.accent}`}>{item.name}</div>
                <div className="text-[11px] text-white/65 truncate">{item.subtitle}</div>
              </div>

              <button
                onClick={() => togglePlatform(item.id)}
                className={`ios-glass-btn px-3.5 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 ${
                  isLinked
                    ? "ring-1 ring-emerald-400 text-emerald-300 bg-emerald-500/15"
                    : "text-white"
                }`}
              >
                {isLinked ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Connected
                  </>
                ) : (
                  <>
                    Connect <ExternalLink className="w-3.5 h-3.5" />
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
