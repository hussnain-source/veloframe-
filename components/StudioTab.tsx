"use client";

import React, { useState, useRef } from "react";
import { Upload, Download, Share2, Sparkles, Crown, Check } from "lucide-react";

const FRAMES = [
  { id: "cyber", name: "Cyber Neon", ring: "border-cyan-400 shadow-[0_0_25px_#22d3ee]", badge: "LIVE", color: "#22d3ee" },
  { id: "mythic", name: "Conqueror Gold", ring: "border-amber-400 shadow-[0_0_25px_#fbbf24]", badge: "PRO", color: "#fbbf24" },
  { id: "inferno", name: "Hellfire Ring", ring: "border-rose-500 shadow-[0_0_25px_#f43f5e]", badge: "HOT", color: "#f43f5e" },
  { id: "void", name: "Phantom Purple", ring: "border-purple-400 shadow-[0_0_25px_#c084fc]", badge: "VIP", color: "#c084fc" },
];

export default function StudioTab({ username }: { username: string }) {
  const [selectedFrame, setSelectedFrame] = useState(FRAMES[0]);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [isVideo, setIsVideo] = useState(false);
  const [motionOn, setMotionOn] = useState(true);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsVideo(file.type.startsWith("video/"));
    setPreviewSrc(URL.createObjectURL(file));
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/?u=${username}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="ios-glass rounded-[32px] p-6 text-center relative overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
            60FPS Live Canvas
          </span>
          <button
            onClick={() => setMotionOn(!motionOn)}
            className="ios-glass-btn px-3 py-1 rounded-full text-[11px] font-semibold text-white"
          >
            {motionOn ? "Hypnic Motion: ON" : "Motion: OFF"}
          </button>
        </div>

        <div className="relative w-44 h-44 mx-auto my-2 flex items-center justify-center">
          <div
            className={`absolute inset-0 rounded-full border-[5px] ${selectedFrame.ring} ${
              motionOn ? "animate-spin-slow" : ""
            }`}
          />
          <div className="w-36 h-36 rounded-full overflow-hidden bg-black/60 border border-white/20 flex items-center justify-center relative z-10">
            {previewSrc ? (
              isVideo ? (
                <video src={previewSrc} autoPlay loop muted playsInline className="w-full h-full object-cover" />
              ) : (
                <img
                  src={previewSrc}
                  alt="Avatar"
                  className={`w-full h-full object-cover transition-transform duration-1000 ${
                    motionOn ? "scale-110 animate-pulse" : ""
                  }`}
                />
              )
            ) : (
              <Sparkles className="w-12 h-12 text-cyan-300 animate-pulse" />
            )}
          </div>
          <div
            style={{ borderColor: selectedFrame.color }}
            className="absolute -bottom-2 z-20 px-3 py-0.5 rounded-full bg-black/80 border text-[10px] font-extrabold tracking-widest text-white shadow-lg"
          >
            ● {selectedFrame.badge}
          </div>
        </div>

        <div className="mt-4 font-bold text-base tracking-wide text-white">@{username}</div>

        <input ref={fileRef} type="file" accept="image/*,video/*" onChange={handleUpload} className="hidden" />
        <button
          onClick={() => fileRef.current?.click()}
          className="ios-glass-btn w-full mt-4 py-3.5 rounded-2xl text-sm font-bold text-cyan-200 flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" /> Upload Photo or 3s Video Loop
        </button>

        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <button
            onClick={() => alert("Rendering 3.5s Live Loop Package...")}
            className="ios-glass-btn py-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-500/30 to-purple-500/30"
          >
            <Download className="w-4 h-4" /> Export Loop
          </button>
          <button
            onClick={handleShare}
            className="ios-glass-btn py-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            {copied ? "Link Copied" : "Bio Card Link"}
          </button>
        </div>
      </div>

      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center gap-2 mb-3">
          <Crown className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-white">Select Animated Frame</h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {FRAMES.map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedFrame(f)}
              className={`ios-glass-btn p-3 rounded-2xl text-left flex items-center gap-3 ${
                selectedFrame.id === f.id ? "ring-2 ring-cyan-400 bg-white/15" : ""
              }`}
            >
              <span className={`w-7 h-7 rounded-full border-2 shrink-0 ${f.ring}`} />
              <div>
                <div className="text-xs font-bold text-white">{f.name}</div>
                <div className="text-[10px] text-white/60">{f.badge} Tier</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
            }
