"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Upload, Download, Share2, Crown, Check, Sparkles, Image as ImageIcon, Wand2 } from "lucide-react";
import {
  FRAMES,
  RING_MASK_STYLE,
  ConnectedPlatformsMap,
  ExportedClip,
  shareClipWithWebShare,
} from "../lib/veloframe";

type Mood = {
  id: string;
  name: string;
  note: string;
  filter: string;
  overlay: string;
  ringGlow: string;
};

const MOODS: Mood[] = [
  {
    id: "golden-hour",
    name: "Golden Hour",
    note: "Warm skin tones, soft sunset glow",
    filter: "saturate(1.12) contrast(1.05) brightness(1.03) sepia(0.12) hue-rotate(-6deg)",
    overlay: "linear-gradient(180deg, rgba(255,190,120,0.18) 0%, rgba(255,120,60,0.10) 40%, rgba(20,10,30,0.22) 100%)",
    ringGlow: "0 0 28px rgba(251,191,36,0.35)",
  },
  {
    id: "soft-film",
    name: "Soft Film",
    note: "Clean film look, gentle contrast",
    filter: "saturate(0.95) contrast(1.08) brightness(1.02)",
    overlay: "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(120,160,255,0.06) 50%, rgba(0,0,0,0.18) 100%)",
    ringGlow: "0 0 26px rgba(186,230,253,0.28)",
  },
  {
    id: "neon-night",
    name: "Neon Night",
    note: "Cool glow with deep shadows",
    filter: "saturate(1.18) contrast(1.15) brightness(0.98) hue-rotate(-8deg)",
    overlay: "linear-gradient(180deg, rgba(34,211,238,0.14) 0%, rgba(168,85,247,0.12) 45%, rgba(0,0,0,0.30) 100%)",
    ringGlow: "0 0 30px rgba(34,211,238,0.35)",
  },
  {
    id: "dream-pop",
    name: "Dream Pop",
    note: "Soft pastel mood, airy highlights",
    filter: "saturate(1.15) contrast(0.98) brightness(1.06)",
    overlay: "linear-gradient(180deg, rgba(253,186,255,0.16) 0%, rgba(147,197,253,0.12) 50%, rgba(30,20,60,0.16) 100%)",
    ringGlow: "0 0 28px rgba(244,114,182,0.30)",
  },
  {
    id: "mono-drama",
    name: "Mono Drama",
    note: "Bold black & white portrait",
    filter: "grayscale(1) contrast(1.2) brightness(1.02)",
    overlay: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.10) 50%, rgba(0,0,0,0.28) 100%)",
    ringGlow: "0 0 24px rgba(255,255,255,0.20)",
  },
  {
    id: "fresh-daylight",
    name: "Fresh Daylight",
    note: "Natural bright everyday portrait",
    filter: "saturate(1.06) contrast(1.04) brightness(1.05)",
    overlay: "linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(180,220,255,0.06) 60%, rgba(0,0,0,0.12) 100%)",
    ringGlow: "0 0 24px rgba(125,211,252,0.24)",
  },
];

function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / 86400000);
}

function moodForDate(date = new Date()): Mood {
  const idx = dayOfYear(date) % MOODS.length;
  return MOODS[idx];
}

type StudioTabProps = {
  username: string;
  selectedFrameId: string;
  onSelectFrameId: (frameId: string) => void;
  connectedPlatforms: ConnectedPlatformsMap;
  exportedClip: ExportedClip | null;
  onExportedClip: (clip: ExportedClip | null) => void;
  onOpenConnectTab: () => void;
  isSharedPreview?: boolean;
};

export default function StudioTab({
  username,
  selectedFrameId,
  onSelectFrameId,
  exportedClip,
  onExportedClip,
}: StudioTabProps) {
  const selectedFrame = FRAMES.find((f) => f.id === selectedFrameId) ?? FRAMES[0];
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageEl, setImageEl] = useState<HTMLImageElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>(() => moodForDate(new Date()));
  const fileRef = useRef<HTMLInputElement | null>(null);

  const dailyMood = useMemo(() => moodForDate(new Date()), []);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNote("Please upload an image file for your daily portrait.");
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImageEl(img);
      setImageUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setMood(moodForDate(new Date()));
      setNote(null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setNote("Could not load that image. Try another one.");
    };
    img.src = url;
  };

  const shuffleMood = () => {
    setMood((prev) => {
      const options = MOODS.filter((m) => m.id !== prev.id);
      return options[Math.floor(Math.random() * options.length)] ?? prev;
    });
  };

  const handleExport = async () => {
    if (!imageEl) {
      setNote("Upload a photo first to generate your portrait.");
      return;
    }
    setIsExporting(true);
    try {
      const size = 1080;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no ctx");

      ctx.fillStyle = "#0b0b12";
      ctx.fillRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.39;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.filter = mood.filter;
      const sw = imageEl.naturalWidth || imageEl.width;
      const sh = imageEl.naturalHeight || imageEl.height;
      const scale = Math.max((r * 2) / sw, (r * 2) / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      ctx.drawImage(imageEl, cx - dw / 2, cy - dh / 2, dw, dh);
      ctx.filter = "none";

      const grad = ctx.createLinearGradient(0, cy - r, 0, cy + r);
      const overlayStops: Record<string, [string, string, string]> = {
        "golden-hour": ["rgba(255,190,120,0.20)", "rgba(255,120,60,0.10)", "rgba(20,10,30,0.25)"],
        "soft-film": ["rgba(255,255,255,0.10)", "rgba(120,160,255,0.06)", "rgba(0,0,0,0.20)"],
        "neon-night": ["rgba(34,211,238,0.16)", "rgba(168,85,247,0.14)", "rgba(0,0,0,0.32)"],
        "dream-pop": ["rgba(253,186,255,0.18)", "rgba(147,197,253,0.14)", "rgba(30,20,60,0.18)"],
        "mono-drama": ["rgba(255,255,255,0.06)", "rgba(0,0,0,0.10)", "rgba(0,0,0,0.30)"],
        "fresh-daylight": ["rgba(255,255,255,0.12)", "rgba(180,220,255,0.06)", "rgba(0,0,0,0.14)"],
      };
      const stops = overlayStops[mood.id] ?? overlayStops["soft-film"];
      grad.addColorStop(0, stops[0]);
      grad.addColorStop(0.5, stops[1]);
      grad.addColorStop(1, stops[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + 18, 0, Math.PI * 2);
      ctx.arc(cx, cy, r, 0, Math.PI * 2, true);
      ctx.closePath();
      ctx.fillStyle = selectedFrame.color;
      ctx.globalAlpha = 0.18;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = selectedFrame.color;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      const badge = `● ${selectedFrame.badge}`;
      ctx.font = "bold 34px sans-serif";
      const bw = ctx.measureText(badge).width + 48;
      const bh = 58;
      const bx = cx - bw / 2;
      const by = cy + r - 10;
      ctx.fillStyle = "rgba(0,0,0,0.85)";
      ctx.strokeStyle = selectedFrame.color;
      ctx.lineWidth = 4;
      const rr = 28;
      ctx.beginPath();
      ctx.moveTo(bx + rr, by);
      ctx.arcTo(bx + bw, by, bx + bw, by + bh, rr);
      ctx.arcTo(bx + bw, by + bh, bx, by + bh, rr);
      ctx.arcTo(bx, by + bh, bx, by, rr);
      ctx.arcTo(bx, by, bx + bw, by, rr);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badge, cx, by + bh / 2 + 1);
      ctx.restore();

      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.font = "bold 42px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`@${username}`, cx, cy + r + 110);

      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = "28px sans-serif";
      ctx.fillText(`${mood.name} · VeloFrame`, cx, cy + r + 155);

      const blob: Blob = await new Promise((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png");
      });
      const url = URL.createObjectURL(blob);
      const filename = `veloframe-${mood.id}-${username.toLowerCase()}.png`;
      onExportedClip({ url, blob, filename, mimeType: "image/png" });

      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      setNote("Portrait exported. You can share it on your profile.");
    } catch {
      setNote("Export failed on this device. Try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (exportedClip) {
      const shared = await shareClipWithWebShare(exportedClip, username);
      if (shared === "shared") return;
    }
    try {
      await navigator.clipboard?.writeText(`${window.location.origin}/?u=${username}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNote("Could not copy link.");
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="ios-glass rounded-[32px] p-6 text-center relative overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Daily Portrait
          </span>
          <span className="ios-glass-btn px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white/80">
            {dailyMood.name} today
          </span>
        </div>

        <div className="relative w-56 h-56 mx-auto my-2 flex items-center justify-center">
          <div
            style={{ ...RING_MASK_STYLE, boxShadow: mood.ringGlow, borderColor: selectedFrame.color }}
            className="z-0 absolute inset-0 rounded-full border-[6px]"
          />
          <div className="w-[12.75rem] h-[12.75rem] rounded-full overflow-hidden bg-black/80 border border-white/20 relative z-10 flex items-center justify-center">
            {imageUrl ? (
              <>
                <img
                  src={imageUrl}
                  alt="Uploaded portrait"
                  className="w-full h-full object-cover"
                  style={{ filter: mood.filter, transform: "scale(1.02)" }}
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: mood.overlay, mixBlendMode: "screen" }}
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: "radial-gradient(circle at 50% 35%, rgba(255,255,255,0.10), transparent 55%)" }}
                />
              </>
            ) : (
              <div className="px-6 text-center">
                <div className="mx-auto mb-2 w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 text-white/70" />
                </div>
                <span className="text-[11px] font-semibold text-white/65 leading-snug block">
                  Upload your photo. It will fill the circle with today&apos;s mood.
                </span>
              </div>
            )}
          </div>

          <div
            style={{ borderColor: selectedFrame.color }}
            className="absolute -bottom-2 z-20 px-3 py-0.5 rounded-full bg-black/85 border text-[10px] font-extrabold tracking-widest text-white shadow-lg"
          >
            ● {selectedFrame.badge}
          </div>
        </div>

        <div className="mt-5 font-bold text-base tracking-wide text-white">@{username}</div>
        <p className="text-[11px] text-white/55 mt-1">
          {mood.name} — {mood.note}
        </p>

        <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        <button
          onClick={() => fileRef.current?.click()}
          className="ios-glass-btn w-full mt-4 py-3.5 rounded-2xl text-sm font-bold text-cyan-200 flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          {imageUrl ? "Change Photo" : "Upload Photo"}
        </button>

        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <button
            onClick={handleExport}
            disabled={isExporting || !imageUrl}
            className="ios-glass-btn py-3 px-2 rounded-2xl text-[11px] font-extrabold text-white flex items-center justify-center gap-1.5 whitespace-nowrap bg-gradient-to-r from-cyan-500/30 to-purple-500/30 disabled:opacity-50"
          >
            <Download className="w-4 h-4 shrink-0" /> {isExporting ? "Exporting..." : "Export Portrait"}
          </button>
          <button
            onClick={handleShare}
            className="ios-glass-btn py-3 px-2 rounded-2xl text-[11px] font-extrabold text-white flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : <Share2 className="w-4 h-4 shrink-0" />}
            {copied ? "Link Copied" : "Bio Card Link"}
          </button>
        </div>

        {note && <p className="mt-3 text-[11px] text-amber-200/90">{note}</p>}
      </div>

      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-purple-300" />
            <h2 className="text-sm font-bold text-white">Daily Mood</h2>
          </div>
          <button
            type="button"
            onClick={shuffleMood}
            className="text-[11px] font-bold text-cyan-200 hover:text-cyan-100"
          >
            Shuffle
          </button>
        </div>
        <p className="text-[11px] text-white/55 mb-3">
          Your photo gets a fresh mood automatically. Today&apos;s pick: <span className="text-white/80 font-semibold">{dailyMood.name}</span>.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMood(m)}
              className={`rounded-xl border px-3 py-2.5 text-left ${
                mood.id === m.id
                  ? "border-cyan-400 bg-cyan-400/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <div className={`text-[11px] font-bold ${mood.id === m.id ? "text-cyan-200" : "text-white"}`}>{m.name}</div>
              <div className="text-[9px] text-white/50 mt-0.5 leading-snug">{m.note}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center gap-2 mb-3">
          <Crown className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-white">Select Frame</h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {FRAMES.map((f) => (
            <button
              key={f.id}
              onClick={() => onSelectFrameId(f.id)}
              className={`ios-glass-btn p-3 rounded-2xl text-left flex items-center gap-3 ${
                selectedFrame.id === f.id ? "ring-2 ring-cyan-400 bg-white/15" : ""
              }`}
            >
              <span
                style={{ borderColor: f.color, boxShadow: `0 0 14px ${f.color}55` }}
                className="w-7 h-7 rounded-full border-2 shrink-0 bg-black/40"
              />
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
