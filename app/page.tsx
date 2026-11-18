"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Upload,
  Download,
  Share2,
  Play,
  Pause,
  Zap,
  Crown,
  ShieldCheck,
  Check,
  Flame,
  Layers,
  Globe,
  RefreshCw,
} from "lucide-react";

type FramePreset = {
  id: string;
  name: string;
  badge: string;
  primary: string;
  secondary: string;
  accent: string;
  style: "cyber" | "gold" | "inferno" | "matrix" | "void" | "minimal";
};

type MotionPreset = {
  id: "pulse" | "sway" | "wave" | "none";
  name: string;
  desc: string;
};

const FRAMES: FramePreset[] = [
  {
    id: "cyber-neon",
    name: "Cyber Valkyrie",
    badge: "POPULAR",
    primary: "#00f0ff",
    secondary: "#a855f7",
    accent: "#38bdf8",
    style: "cyber",
  },
  {
    id: "mythic-gold",
    name: "Conqueror Mythic",
    badge: "PRO",
    primary: "#fbbf24",
    secondary: "#f59e0b",
    accent: "#fef08a",
    style: "gold",
  },
  {
    id: "inferno-ring",
    name: "Hellfire Core",
    badge: "HOT",
    primary: "#ef4444",
    secondary: "#f97316",
    accent: "#fde047",
    style: "inferno",
  },
  {
    id: "matrix-pulse",
    name: "Venom Circuit",
    badge: "FREE",
    primary: "#10b981",
    secondary: "#059669",
    accent: "#6ee7b7",
    style: "matrix",
  },
  {
    id: "royal-void",
    name: "Phantom Eclipse",
    badge: "PRO",
    primary: "#ec4899",
    secondary: "#6366f1",
    accent: "#f472b6",
    style: "void",
  },
  {
    id: "clean-minimal",
    name: "Aero Glass",
    badge: "FREE",
    primary: "#e2e8f0",
    secondary: "#94a3b8",
    accent: "#ffffff",
    style: "minimal",
  },
];

const MOTIONS: MotionPreset[] = [
  { id: "pulse", name: "Hypnic Breath", desc: "Smooth 3s kinetic zoom" },
  { id: "sway", name: "3D Gyro Drift", desc: "Subtle orbital parallax" },
  { id: "wave", name: "Energy Surge", desc: "Dynamic beat bounce" },
  { id: "none", name: "Pure Video", desc: "Original clip motion" },
];

export default function VeloFrameStudio() {
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"image" | "video">("image");
  const [selectedFrame, setSelectedFrame] = useState<FramePreset>(FRAMES[0]);
  const [selectedMotion, setSelectedMotion] = useState<MotionPreset["id"]>("pulse");
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [username, setUsername] = useState<string>("HUXNAIN_VIP");
  const [statusTag, setStatusTag] = useState<string>("LIVE");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const demoSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
        <defs>
          <radialGradient id="bg" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stop-color="#1e1b4b"/>
            <stop offset="55%" stop-color="#0f172a"/>
            <stop offset="100%" stop-color="#020617"/>
          </radialGradient>
          <linearGradient id="visor" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#00f0ff"/>
            <stop offset="100%" stop-color="#a855f7"/>
          </linearGradient>
        </defs>
        <rect width="512" height="512" fill="url(#bg)"/>
        <circle cx="256" cy="215" r="95" fill="#1e293b" stroke="url(#visor)" stroke-width="6"/>
        <path d="M180 205 Q256 175 332 205 L320 235 Q256 218 192 235 Z" fill="url(#visor)"/>
        <path d="M115 470 C115 365 397 365 397 470" fill="#1e293b" stroke="url(#visor)" stroke-width="6"/>
        <text x="256" y="435" font-family="sans-serif" font-weight="bold" font-size="26" fill="#38bdf8" text-anchor="middle" letter-spacing="4">VELOFRAME</text>
      </svg>
    `;
    const encoded = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(demoSvg);
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      setMediaUrl(encoded);
      setMediaType("image");
    };
    img.src = encoded;
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    if (file.type.startsWith("video/")) {
      setMediaType("video");
      setMediaUrl(url);
      setSelectedMotion("none");
      if (videoRef.current) {
        videoRef.current.src = url;
        videoRef.current.loop = true;
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        videoRef.current.play().catch(() => {});
      }
    } else {
      setMediaType("image");
      setMediaUrl(url);
      if (selectedMotion === "none") setSelectedMotion("pulse");
      const img = new Image();
      img.onload = () => {
        imageRef.current = img;
      };
      img.src = url;
    }
  };

  useEffect(() => {
    let animationFrameId: number;
    const startTime = performance.now();

    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const size = canvas.width;
      const center = size / 2;
      const elapsed = isPlaying ? (now - startTime) / 1000 : 1.2;

      ctx.clearRect(0, 0, size, size);

      ctx.fillStyle = "#070913";
      ctx.fillRect(0, 0, size, size);

      const avatarRadius = size * 0.37;
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, avatarRadius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      let scale = 1.04;
      let offsetX = 0;
      let offsetY = 0;

      if (selectedMotion === "pulse") {
        scale = 1.08 + Math.sin(elapsed * 2.4) * 0.07;
      } else if (selectedMotion === "sway") {
        scale = 1.12;
        offsetX = Math.cos(elapsed * 2.0) * 14;
        offsetY = Math.sin(elapsed * 2.0) * 10;
      } else if (selectedMotion === "wave") {
        scale = 1.07 + Math.abs(Math.sin(elapsed * 3.5)) * 0.09;
      }

      const drawMedia = (source: HTMLImageElement | HTMLVideoElement, srcW: number, srcH: number) => {
        if (!srcW || !srcH) return;
        const boxSize = avatarRadius * 2;
        const aspect = srcW / srcH;
        let drawW = boxSize;
        let drawH = boxSize;
        if (aspect > 1) {
          drawW = boxSize * aspect;
        } else {
          drawH = boxSize / aspect;
        }
        ctx.save();
        ctx.translate(center + offsetX, center + offsetY);
        ctx.scale(scale, scale);
        ctx.drawImage(source, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      };

      if (mediaType === "video" && videoRef.current && videoRef.current.readyState >= 2) {
        drawMedia(videoRef.current, videoRef.current.videoWidth, videoRef.current.videoHeight);
      } else if (mediaType === "image" && imageRef.current) {
        drawMedia(imageRef.current, imageRef.current.width, imageRef.current.height);
      }

      const innerGrad = ctx.createRadialGradient(center, center, avatarRadius * 0.65, center, center, avatarRadius);
      innerGrad.addColorStop(0, "rgba(0,0,0,0)");
      innerGrad.addColorStop(1, "rgba(0,0,0,0.45)");
      ctx.fillStyle = innerGrad;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();

      const frameRadius = size * 0.405;

      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, frameRadius, 0, Math.PI * 2);
      ctx.strokeStyle = selectedFrame.primary;
      ctx.lineWidth = 10;
      ctx.shadowColor = selectedFrame.primary;
      ctx.shadowBlur = 24 + Math.sin(elapsed * 4) * 8;
      ctx.globalAlpha = 0.55;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(elapsed * 1.4);
      const ringGrad = ctx.createLinearGradient(-frameRadius, -frameRadius, frameRadius, frameRadius);
      ringGrad.addColorStop(0, selectedFrame.primary);
      ringGrad.addColorStop(0.5, selectedFrame.accent);
      ringGrad.addColorStop(1, selectedFrame.secondary);

      ctx.beginPath();
      ctx.arc(0, 0, frameRadius, 0, Math.PI * 2);
      ctx.strokeStyle = ringGrad;
      ctx.lineWidth = 12;
      ctx.stroke();

      ctx.lineWidth = 5;
      ctx.strokeStyle = selectedFrame.accent;
      for (let i = 0; i < 4; i++) {
        const startA = (i * Math.PI) / 2 + 0.25;
        const endA = startA + 0.65;
        ctx.beginPath();
        ctx.arc(0, 0, frameRadius + 14, startA, endA);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(-elapsed * 2.2);
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI * 2) / 6;
        const px = Math.cos(angle) * (frameRadius + 6);
        const py = Math.sin(angle) * (frameRadius + 6);
        ctx.beginPath();
        ctx.arc(px, py, i % 2 === 0 ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? selectedFrame.accent : "#ffffff";
        ctx.shadowColor = selectedFrame.primary;
        ctx.shadowBlur = 12;
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(center, center - frameRadius - 10);
      ctx.fillStyle = selectedFrame.primary;
      ctx.shadowColor = selectedFrame.primary;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(14, 2);
      ctx.lineTo(0, -3);
      ctx.lineTo(-14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (statusTag.trim()) {
        const pillW = 112;
        const pillH = 28;
        const pillY = center + frameRadius - 8;

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(center - pillW / 2, pillY, pillW, pillH, 14);
        ctx.fillStyle = "#090d16";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = selectedFrame.primary;
        ctx.stroke();

        const dotAlpha = 0.5 + 0.5 * Math.sin(elapsed * 6);
        ctx.beginPath();
        ctx.arc(center - 34, pillY + pillH / 2, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(239, 68, 68, ${dotAlpha})`;
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(statusTag.toUpperCase().slice(0, 8), center + 6, pillY + pillH / 2 + 0.5);
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [selectedFrame, selectedMotion, mediaType, isPlaying, statusTag]);

  const handleExportVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas || isExporting) return;

    setIsExporting(true);
    setExportProgress(0);
    setIsPlaying(true);

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2500000 });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = `veloframe-${username.toLowerCase()}-live.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setIsExporting(false);
        setExportProgress(100);
      };

      recorder.start();
      const durationMs = 3500;
      const start = Date.now();
      const timer = setInterval(() => {
        const pct = Math.min(99, Math.round(((Date.now() - start) / durationMs) * 100));
        setExportProgress(pct);
      }, 100);

      setTimeout(() => {
        clearInterval(timer);
        if (recorder.state !== "inactive") recorder.stop();
      }, durationMs);
    } catch {
      const link = document.createElement("a");
      link.download = `veloframe-${username.toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      setIsExporting(false);
    }
  };

  const handleCopyBioLink = () => {
    const shareUrl = `${window.location.origin}/?u=${encodeURIComponent(username)}&frame=${selectedFrame.id}`;
    navigator.clipboard?.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#050508] text-slate-100 pb-20">
      <video ref={videoRef} className="hidden" muted loop playsInline />

      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050508]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 shadow-lg shadow-cyan-500/25">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-200 to-purple-300 bg-clip-text text-transparent">
                VeloFrame
              </span>
              <span className="ml-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                Beta v1.0
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Globe className="h-3.5 w-3.5" /> Free Soft-Launch Access
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6">
        <div className="mb-8 rounded-2xl border border-white/10 bg-gradient-to-r from-cyan-950/40 via-slate-900/80 to-purple-950/40 p-5 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Live Video Avatars & Gaming Frames
              </h1>
              <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                Upload any photo or 3–4 second clip, apply Hypnic kinetic motion + glowing animated borders, and export for Telegram, Discord, or your social bio card—rendered 100% on your device.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-3.5 py-2 rounded-xl self-start">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Zero Server Lag Engine</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full rounded-3xl border border-white/10 bg-[#0b0d17] p-6 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Live 60FPS Preview
                </span>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? "Pause" : "Play"}
                </button>
              </div>

              <div className="relative mx-auto flex aspect-square w-full max-w-[320px] items-center justify-center rounded-2xl bg-[#05060c] p-2 border border-white/5">
                <canvas
                  ref={canvasRef}
                  width={480}
                  height={480}
                  className="h-full w-full rounded-xl object-contain"
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">
                    Display Handle
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    maxLength={16}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-400 mb-1">
                    Live Badge Text
                  </label>
                  <input
                    type="text"
                    value={statusTag}
                    onChange={(e) => setStatusTag(e.target.value)}
                    maxLength={8}
                    placeholder="LIVE"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-400/50 bg-cyan-500/10 py-3 text-sm font-bold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                <Upload className="h-4 w-4" />
                Upload Photo or 3–4s Video Loop
              </button>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  onClick={handleExportVideo}
                  disabled={isExporting}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-cyan-500/20 transition hover:opacity-95 disabled:opacity-60"
                >
                  {isExporting ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Rendering {exportProgress}%
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      Export 3.5s Loop
                    </>
                  )}
                </button>

                <button
                  onClick={handleCopyBioLink}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-bold text-slate-100 transition hover:bg-white/10"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4 text-
