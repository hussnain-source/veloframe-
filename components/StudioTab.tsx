"use client";

import React, { useState, useRef, useEffect } from "react";
import { Upload, Download, Share2, Crown, Check, Box, RefreshCw, Sparkles } from "lucide-react";

const FRAMES = [
  { id: "cyber", name: "Cyber Neon", ring: "border-cyan-400 shadow-[0_0_25px_#22d3ee]", badge: "LIVE", color: "#22d3ee", video: "/frames/cyber.webm" },
  { id: "mythic", name: "Conqueror Gold", ring: "border-amber-400 shadow-[0_0_25px_#fbbf24]", badge: "PRO", color: "#fbbf24", video: "/frames/mythic.webm" },
  { id: "inferno", name: "Hellfire Ring", ring: "border-rose-500 shadow-[0_0_25px_#f43f5e]", badge: "HOT", color: "#f43f5e", video: "/frames/inferno.mp4" },
  { id: "void", name: "Phantom Purple", ring: "border-purple-400 shadow-[0_0_25px_#c084fc]", badge: "VIP", color: "#c084fc", video: "/frames/vip.mp4" },
];

type Effect3D = "pop3d" | "orbit" | "swing" | "off";

export default function StudioTab({ username }: { username: string }) {
  const [selectedFrame, setSelectedFrame] = useState(FRAMES[0]);
  const [effect3D, setEffect3D] = useState<Effect3D>("pop3d");
  const [isVideo, setIsVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing3D, setIsProcessing3D] = useState(false);
  const [loadingText, setLoadingText] = useState("Preparing 3D Depth...");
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

  // Smooth, low-frequency depth map to prevent sharp pixel tearing
  const buildSmoothDepthMap = (img: HTMLImageElement): HTMLCanvasElement => {
    const size = 128;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const ctx = off.getContext("2d")!;
    ctx.filter = "blur(10px)";
    ctx.drawImage(img, 0, 0, size, size);
    ctx.filter = "none";

    const data = ctx.getImageData(0, 0, size, size).data;
    const out = ctx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const nx = (x - size * 0.5) / (size * 0.45);
        const ny = (y - size * 0.5) / (size * 0.45);
        const radial = Math.max(0, 1 - Math.min(1, Math.sqrt(nx * nx + ny * ny)));
        const smoothRadial = radial * radial * (3 - 2 * radial);
        const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
        const depth = Math.round((smoothRadial * 0.75 + lum * 0.25) * 255);
        out.data[idx] = depth;
        out.data[idx + 1] = depth;
        out.data[idx + 2] = depth;
        out.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(out, 0, 0);
    return off;
  };

  const applyImageWithDepth = (img: HTMLImageElement, showLoading: boolean) => {
    if (showLoading) {
      setIsProcessing3D(true);
      setLoadingText("Analyzing Subject & Depth...");
    }

    depthCanvasRef.current = buildSmoothDepthMap(img);
    imgElementRef.current = img;
    needsTextureSyncRef.current = true;

    if (showLoading) {
      setTimeout(() => {
        setLoadingText("Applying Clean Pop 3D...");
      }, 300);
      setTimeout(() => {
        setIsProcessing3D(false);
      }, 750);
    }
  };

  useEffect(() => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <defs>
        <radialGradient id="g" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stop-color="#312e81"/>
          <stop offset="60%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#020617"/>
        </radialGradient>
        <linearGradient id="v" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#22d3ee"/>
          <stop offset="100%" stop-color="#c084fc"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" fill="url(#g)"/>
      <circle cx="256" cy="210" r="95" fill="#1e293b" stroke="url(#v)" stroke-width="8"/>
      <path d="M175 200 Q256 168 337 200 L324 234 Q256 214 188 234 Z" fill="url(#v)"/>
      <path d="M110 480 C110 360 402 360 402 480" fill="#1e293b" stroke="url(#v)" stroke-width="8"/>
    </svg>`;
    const img = new Image();
    img.onload = () => {
      applyImageWithDepth(img, false);
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }, []);

  useEffect(() => {
    if (isVideo) return;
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

    // Subtle, artifact-free depth parallax: keeps edges crisp with zero tearing
    const fs = `
      precision mediump float;
      uniform sampler2D u_img;
      uniform sampler2D u_depth;
      uniform vec2 u_offset;
      uniform float u_zoom;
      uniform float u_pop;
      varying vec2 v_uv;

      void main() {
        vec2 p = (v_uv - 0.5) / u_zoom + 0.5;
        float d = texture2D(u_depth, clamp(p, 0.02, 0.98)).r;

        // Gentle foreground lift + subtle background counter-drift without harsh tearing
        float popScale = 1.0 - (d - 0.5) * u_pop;
        vec2 lifted = (p - 0.5) * popScale + 0.5;
        vec2 displaced = lifted + u_offset * (0.35 - d * 0.35);

        gl_FragColor = texture2D(u_img, clamp(displaced, 0.01, 0.99));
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

      // Smooth 3.5s loop
      const phase = (((now - start) % 3500) / 3500) * Math.PI * 2;
      const wave = 0.5 - 0.5 * Math.cos(phase);
      const mode = effectRef.current;

      let ox = 0;
      let oy = 0;
      let zoom = 1.12;
      let pop = 0.0;

      if (mode === "pop3d") {
        ox = Math.sin(phase) * 0.032;
        oy = Math.sin(phase * 0.5) * 0.015;
        zoom = 1.12 + wave * 0.04;
        pop = 0.035 + wave * 0.025;
      } else if (mode === "orbit") {
        ox = Math.cos(phase) * 0.035;
        oy = Math.sin(phase) * 0.025;
        zoom = 1.12;
        pop = 0.02;
      } else if (mode === "swing") {
        ox = Math.sin(phase) * 0.04;
        oy = 0;
        zoom = 1.12;
        pop = 0.02;
      } else {
        zoom = 1.04;
      }

      gl.uniform2f(uOffset, ox, oy);
      gl.uniform1f(uZoom, zoom);
      gl.uniform1f(uPop, pop);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [isVideo]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (file.type.startsWith("video/")) {
      setIsVideo(true);
      setVideoUrl(url);
    } else {
      setIsVideo(false);
      setVideoUrl(null);
      const img = new Image();
      img.onload = () => {
        applyImageWithDepth(img, true);
      };
      img.src = url;
    }
  };

  const handleExport3SecLoop = () => {
    const canvas = glCanvasRef.current;
    if (!canvas || isExporting) return;

    setIsExporting(true);
    setProgress(0);

    try {
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `veloframe-pop3d-${username.toLowerCase()}.webm`;
        link.click();
        setIsExporting(false);
        setProgress(100);
      };

      recorder.start();
      const t0 = Date.now();
      const interval = setInterval(() => {
        setProgress(Math.min(99, Math.round(((Date.now() - t0) / 3500) * 100)));
      }, 100);

      setTimeout(() => {
        clearInterval(interval);
        if (recorder.state !== "inactive") recorder.stop();
      }, 3500);
    } catch {
      const link = document.createElement("a");
      link.download = `veloframe-pop3d-${username.toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      setIsExporting(false);
    }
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
              className={`absolute inset-0 w-full h-full rounded-full object-cover border-[5px] ${selectedFrame.ring}`}
            />
          ) : (
            <div className={`absolute inset-0 rounded-full border-[5px] ${selectedFrame.ring} animate-spin-slow`} />
          )}

          <div className="w-36 h-36 rounded-full overflow-hidden bg-black/75 border border-white/20 relative z-10">
            {isVideo && videoUrl ? (
              <video src={videoUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
            ) : (
              <canvas ref={glCanvasRef} width={360} height={360} className="w-full h-full object-cover" />
            )}

            {isProcessing3D && (
              <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-md flex flex-col items-center justify-center p-3 text-center">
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
          <div className="grid grid-cols-4 gap-1.5 mt-4">
            {[
              { id: "pop3d", label: "Pop 3D" },
              { id: "orbit", label: "3D Orbit" },
              { id: "swing", label: "3D Swing" },
              { id: "off", label: "Flat" },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setEffect3D(m.id as Effect3D)}
                className={`ios-glass-btn py-2 rounded-xl text-[11px] font-bold ${
                  effect3D === m.id ? "ring-1 ring-cyan-400 text-cyan-200 bg-white/15" : "text-white/70"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}

        <input ref={fileRef} type="file" accept="image/*,video/*" onChange={handleUpload} className="hidden" />
        <button
          onClick={() => fileRef.current?.click()}
          disabled={isProcessing3D}
          className="ios-glass-btn w-full mt-3 py-3.5 rounded-2xl text-sm font-bold text-cyan-200 flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          {isProcessing3D ? "Generating Pop 3D..." : "Upload Photo (Pop 3D) or Video"}
        </button>

        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <button
            onClick={handleExport3SecLoop}
            disabled={isExporting || isProcessing3D}
            className="ios-glass-btn py-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-500/30 to-purple-500/30"
          >
            {isExporting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> {progress}%
              </>
            ) : (
              <>
                <Download className="w-4 h-4" /> Export Pop 3D Video
              </>
            )}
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
              {f.video ? (
                <video
                  src={f.video}
                  autoPlay
                  loop
                  muted
                  playsInline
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
