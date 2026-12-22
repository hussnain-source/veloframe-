"use client";

import React, { useState, useRef, useEffect } from "react";
import { Upload, Download, Share2, Crown, Check, Box, RefreshCw, Sparkles } from "lucide-react";
import {
  FRAMES,
  RING_MASK_STYLE,
  LOOP_DURATION_MS,
  ConnectedPlatformsMap,
  ExportedClip,
  pickSupportedVideoMimeType,
  extensionForMimeType,
  shareClipWithWebShare,
} from "../lib/veloframe";

type Effect3D = "live" | "hairwind" | "cinematic" | "pop3d" | "orbit" | "off";

const EFFECTS: { id: Effect3D; label: string; hint: string }[] = [
  { id: "live", label: "Live Portrait", hint: "Body sway + eye blink + hair motion" },
  { id: "hairwind", label: "Hair Wind", hint: "Windy hair + gentle head movement" },
  { id: "cinematic", label: "Cinematic", hint: "Slow camera push + parallax depth" },
  { id: "pop3d", label: "3D Pop", hint: "Depth pop-out effect" },
  { id: "orbit", label: "3D Orbit", hint: "Smooth orbit parallax" },
  { id: "off", label: "Still", hint: "No motion" },
];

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
  const [effect3D, setEffect3D] = useState<Effect3D>("live");
  const [hasMedia, setHasMedia] = useState(false);
  const [isVideo, setIsVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing3D, setIsProcessing3D] = useState(false);
  const [loadingText, setLoadingText] = useState("Preparing live portrait...");
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgElementRef = useRef<HTMLImageElement | null>(null);
  const depthCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const needsTextureSyncRef = useRef<boolean>(false);
  const effectRef = useRef<Effect3D>(effect3D);

  useEffect(() => {
    effectRef.current = effect3D;
  }, [effect3D]);

  const buildSmoothDepthMap = (img: HTMLImageElement): HTMLCanvasElement => {
    const size = 128;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const ctx = off.getContext("2d")!;
    // Slight blur keeps depth smooth so the animation doesn't tear edges.
    ctx.filter = "blur(8px)";
    ctx.drawImage(img, 0, 0, size, size);
    ctx.filter = "none";

    const data = ctx.getImageData(0, 0, size, size).data;
    const out = ctx.createImageData(size, size);

    // Heuristic depth: center-weighted subject + brightness + gentle upper-face boost.
    // This drives a "live portrait" style motion (subtle body/hair parallax) without a heavy AI model.
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const nx = (x - size * 0.5) / (size * 0.46);
        const ny = (y - size * 0.5) / (size * 0.46);
        const radial = Math.max(0, 1 - Math.min(1, Math.sqrt(nx * nx + ny * ny)));
        const smoothRadial = radial * radial * (3 - 2 * radial);

        const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
        const faceBias = Math.max(0, 1 - Math.abs(ny + 0.15) * 1.4) * 0.18; // slight bias around upper-middle
        const hairBias = Math.max(0, 1 - Math.abs(ny + 0.55) * 1.8) * 0.08;   // tiny bias near top (hair area)
        const depth = Math.max(0, Math.min(1, smoothRadial * 0.68 + lum * 0.22 + faceBias + hairBias));
        const d = Math.round(depth * 255);
        out.data[idx] = d;
        out.data[idx + 1] = d;
        out.data[idx + 2] = d;
        out.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(out, 0, 0);
    return off;
  };

  const applyImageWithDepth = (img: HTMLImageElement) => {
    setIsProcessing3D(true);
    setLoadingText("Analyzing photo for live motion...");

    depthCanvasRef.current = buildSmoothDepthMap(img);
    imgElementRef.current = img;
    needsTextureSyncRef.current = true;
    setHasMedia(true);

    setTimeout(() => {
      setLoadingText("Adding body, blink & hair motion...");
    }, 300);
    setTimeout(() => {
      setIsProcessing3D(false);
    }, 750);
  };

  useEffect(() => {
    if (isVideo || !hasMedia) return;
    const canvas = glCanvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
    if (!gl) return;

    const vs = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        v_uv.y = 1.0 - v_uv.y;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fs = `
      precision mediump float;
      uniform sampler2D u_img;
      uniform sampler2D u_depth;
      uniform vec2 u_offset;
      uniform float u_zoom;
      uniform float u_pop;
      uniform float u_time;
      uniform float u_blink;
      uniform float u_hair;
      uniform float u_bob;
      varying vec2 v_uv;

      void main() {
        vec2 p = (v_uv - 0.5) / u_zoom + 0.5;
        float d = texture2D(u_depth, clamp(p, 0.02, 0.98)).r;
        vec2 c = p - 0.5;

        // Body/parallax depth pop
        float popScale = 1.0 - (d - 0.5) * u_pop;
        vec2 lifted = c * popScale + 0.5;
        vec2 displaced = lifted + u_offset * (0.35 - d * 0.35);

        // Subtle body bob (vertical) so the portrait feels alive
        displaced.y += sin(u_time * 1.2) * 0.0035 * u_bob;

        // Hair/edge wind: stronger near top and on subject edges
        float topMask = smoothstep(0.25, -0.55, c.y);
        float sideMask = smoothstep(0.10, 0.55, abs(c.x));
        float hairMask = topMask * (0.35 + 0.65 * sideMask) * (0.25 + d * 0.9);
        float wind = sin(u_time * 2.4 + p.y * 18.0) * 0.010
                   + sin(u_time * 1.7 + p.y * 9.0) * 0.006;
        displaced.x += wind * u_hair * hairMask;
        displaced.y += sin(u_time * 1.8 + p.x * 10.0) * 0.0025 * u_hair * hairMask;

        vec4 color = texture2D(u_img, clamp(displaced, 0.01, 0.99));

        // Eye blink (heuristic): darken a soft eye band in the upper face area
        vec2 ec = displaced - 0.5;
        float eyeY = -0.10;
        float eyeH = 0.055;
        float blinkOpen = mix(1.0, 0.18, clamp(u_blink, 0.0, 1.0));
        float eyeBand = exp(-pow((ec.y - eyeY) / (eyeH * blinkOpen), 2.0));
        float eyeSide = exp(-pow(abs(ec.x) / 0.19, 2.0));
        float eyeMask = eyeBand * eyeSide * smoothstep(0.55, 0.20, abs(ec.x));
        color.rgb *= 1.0 - (0.38 * u_blink * eyeMask);

        // Slight global breathe/lighting pulse
        float breathe = 1.0 + sin(u_time * 1.1) * 0.012 * u_bob;
        color.rgb *= breathe;

        gl_FragColor = color;
      }
    `;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const makeTex = (unit: number) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };

    const imgTex = makeTex(0);
    const depthTex = makeTex(1);
    gl.uniform1i(gl.getUniformLocation(prog, "u_img"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "u_depth"), 1);

    const uOffset = gl.getUniformLocation(prog, "u_offset");
    const uZoom = gl.getUniformLocation(prog, "u_zoom");
    const uPop = gl.getUniformLocation(prog, "u_pop");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uBlink = gl.getUniformLocation(prog, "u_blink");
    const uHair = gl.getUniformLocation(prog, "u_hair");
    const uBob = gl.getUniformLocation(prog, "u_bob");

    let rafId: number;
    const start = performance.now();

    const draw = (now: number) => {
      if (needsTextureSyncRef.current && imgElementRef.current && depthCanvasRef.current) {
        needsTextureSyncRef.current = false;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, imgTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgElementRef.current);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, depthTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, depthCanvasRef.current);
      }

      const t = (now - start) / 1000;
      const phase = (((now - start) % LOOP_DURATION_MS) / LOOP_DURATION_MS) * Math.PI * 2;
      const wave = 0.5 - 0.5 * Math.cos(phase);
      const mode = effectRef.current;

      let ox = 0;
      let oy = 0;
      let zoom = 1.08;
      let pop = 0.0;
      let blink = 0.0;
      let hair = 0.0;
      let bob = 0.0;

      // Blink pulse: quick blink around phase ~1.2 and ~4.6 in the loop
      const blink1 = Math.exp(-Math.pow((phase - 1.1) / 0.22, 2));
      const blink2 = Math.exp(-Math.pow((phase - 4.4) / 0.20, 2));
      const blinkPulse = Math.min(1, blink1 + blink2 * 0.85);

      if (mode === "live") {
        // Natural "live portrait": body sway + breathe + blink + hair wind
        ox = Math.sin(phase) * 0.018;
        oy = Math.sin(phase * 0.8) * 0.010 - wave * 0.004;
        zoom = 1.10 + wave * 0.035;
        pop = 0.030 + wave * 0.015;
        blink = blinkPulse;
        hair = 1.0;
        bob = 1.0;
      } else if (mode === "hairwind") {
        ox = Math.sin(phase * 0.9) * 0.014;
        oy = Math.sin(phase * 0.6) * 0.008;
        zoom = 1.09 + wave * 0.025;
        pop = 0.024;
        blink = blinkPulse * 0.6;
        hair = 1.6;
        bob = 0.8;
      } else if (mode === "cinematic") {
        ox = Math.sin(phase * 0.7) * 0.022;
        oy = Math.cos(phase * 0.5) * 0.012;
        zoom = 1.06 + wave * 0.055;
        pop = 0.040;
        blink = blinkPulse * 0.35;
        hair = 0.45;
        bob = 0.6;
      } else if (mode === "pop3d") {
        ox = Math.sin(phase) * 0.032;
        oy = Math.sin(phase * 0.5) * 0.015;
        zoom = 1.12 + wave * 0.04;
        pop = 0.038 + wave * 0.02;
        blink = blinkPulse * 0.25;
        hair = 0.25;
        bob = 0.4;
      } else if (mode === "orbit") {
        ox = Math.cos(phase) * 0.035;
        oy = Math.sin(phase) * 0.025;
        zoom = 1.11;
        pop = 0.028;
        blink = blinkPulse * 0.2;
        hair = 0.2;
        bob = 0.3;
      } else {
        zoom = 1.04;
        pop = 0.0;
        blink = 0.0;
        hair = 0.0;
        bob = 0.0;
      }

      gl.uniform2f(uOffset, ox, oy);
      gl.uniform1f(uZoom, zoom);
      gl.uniform1f(uPop, pop);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uBlink, blink);
      gl.uniform1f(uHair, hair);
      gl.uniform1f(uBob, bob);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isVideo, hasMedia]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (file.type.startsWith("video/")) {
      setIsVideo(true);
      setVideoUrl(url);
      setHasMedia(true);
    } else {
      setIsVideo(false);
      setVideoUrl(null);
      const img = new Image();
      img.onload = () => {
        applyImageWithDepth(img);
      };
      img.src = url;
    }
  };

  const handleExport3SecLoop = () => {
    const canvas = glCanvasRef.current;
    if (!canvas || isExporting || !hasMedia || isVideo) return;

    setIsExporting(true);
    setProgress(0);

    try {
      const mimeType = pickSupportedVideoMimeType();
      const ext = extensionForMimeType(mimeType);
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        const clipUrl = URL.createObjectURL(blob);
        const filename = `veloframe-live-${effectRef.current}-${username.toLowerCase()}.${ext}`;

        onExportedClip({ url: clipUrl, blob, filename, mimeType, durationSec: LOOP_DURATION_MS / 1000 });

        const link = document.createElement("a");
        link.href = clipUrl;
        link.download = filename;
        link.click();
        setIsExporting(false);
        setProgress(100);
      };

      recorder.start();
      const t0 = Date.now();
      const interval = setInterval(() => {
        setProgress(Math.min(99, Math.round(((Date.now() - t0) / LOOP_DURATION_MS) * 100)));
      }, 100);

      setTimeout(() => {
        clearInterval(interval);
        if (recorder.state !== "inactive") recorder.stop();
      }, LOOP_DURATION_MS);
    } catch {
      const link = document.createElement("a");
      link.download = `veloframe-live-${username.toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (exportedClip) {
      const shared = await shareClipWithWebShare(exportedClip, username);
      if (shared === "shared") return;
    }
    navigator.clipboard?.writeText(`${window.location.origin}/?u=${username}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="ios-glass rounded-[32px] p-6 text-center relative overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300 flex items-center gap-1">
            <Box className="w-3.5 h-3.5" /> Pop 3D Engine
          </span>
          <span className="ios-glass-btn px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white/80">
            3.5s Loop
          </span>
        </div>

        <div className="relative w-44 h-44 mx-auto my-2 flex items-center justify-center">
          {selectedFrame.video ? (
            <video
              key={selectedFrame.video}
              src={selectedFrame.video}
              autoPlay
              loop
              muted
              playsInline
              style={RING_MASK_STYLE}
              className={`z-0 absolute inset-0 w-full h-full rounded-full object-cover border-[5px] ${selectedFrame.ring}`}
            />
          ) : (
            <div
              style={RING_MASK_STYLE}
              className={`z-0 absolute inset-0 rounded-full border-[5px] ${selectedFrame.ring} animate-spin-slow`}
            />
          )}

          <div className="w-36 h-36 rounded-full overflow-hidden bg-black/90 border border-white/20 relative z-10 flex items-center justify-center">
            {isVideo && videoUrl ? (
              <video src={videoUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
            ) : hasMedia ? (
              <canvas ref={glCanvasRef} width={360} height={360} className="w-full h-full object-cover" />
            ) : (
              <span className="text-[11px] font-semibold text-white/60 px-3">
                Upload a photo or video to preview
              </span>
            )}

            {isProcessing3D && (
              <div className="absolute inset-0 z-30 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-3 text-center">
                <div className="w-8 h-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin mb-2" />
                <Sparkles className="w-3.5 h-3.5 text-cyan-300 mb-0.5" />
                <span className="text-[10px] font-bold text-white leading-tight">{loadingText}</span>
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

        <div className="mt-4 font-bold text-base tracking-wide text-white">@{username}</div>

        {!isVideo && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-white/80">Live Motion Effects</span>
              <span className="text-[10px] text-white/50">Image → Live Video</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {EFFECTS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setEffect3D(m.id)}
                  className={`ios-glass-btn p-2.5 rounded-xl text-left ${
                    effect3D === m.id ? "ring-1 ring-cyan-400 bg-white/15" : "text-white/75"
                  }`}
                >
                  <div className={`text-[11px] font-bold ${effect3D === m.id ? "text-cyan-200" : "text-white"}`}>
                    {m.label}
                  </div>
                  <div className="text-[9px] text-white/55 leading-snug mt-0.5">{m.hint}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        <input ref={fileRef} type="file" accept="image/*,video/*" onChange={handleUpload} className="hidden" />
        <button
          onClick={() => fileRef.current?.click()}
          disabled={isProcessing3D}
          className="ios-glass-btn w-full mt-3 py-3.5 rounded-2xl text-sm font-bold text-cyan-200 flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          {isProcessing3D ? "Creating Live Motion..." : "Upload Photo (Image → Live Video) or Video"}
        </button>

        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <button
            onClick={handleExport3SecLoop}
            disabled={isExporting || isProcessing3D || !hasMedia || isVideo}
            className="ios-glass-btn py-3 px-2 rounded-2xl text-[11px] font-extrabold text-white flex items-center justify-center gap-1.5 whitespace-nowrap bg-gradient-to-r from-cyan-500/30 to-purple-500/30 disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin shrink-0" /> {progress}%
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" /> Export Live Video
              </>
            )}
          </button>
          <button
            onClick={handleShare}
            className="ios-glass-btn py-3 px-2 rounded-2xl text-[11px] font-extrabold text-white flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : <Share2 className="w-4 h-4 shrink-0" />}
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
              onClick={() => onSelectFrameId(f.id)}
              className={`ios-glass-btn p-3 rounded-2xl text-left flex items-center gap-3 ${
                selectedFrame.id === f.id ? "ring-2 ring-cyan-400 bg-white/15" : ""
              }`}
            >
              {f.video ? (
                <video
                  src={f.video}
                  autoPlay
                  loop
                  muted
                  playsInline
                  style={RING_MASK_STYLE}
                  className={`w-7 h-7 rounded-full object-cover border-2 shrink-0 ${f.ring}`}
                />
              ) : (
                <span className={`w-7 h-7 rounded-full border-2 shrink-0 ${f.ring}`} />
              )}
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
