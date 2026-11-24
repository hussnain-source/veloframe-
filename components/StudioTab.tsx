"use client";

import React, { useState, useRef, useEffect } from "react";
import { Upload, Download, Share2, Crown, Check, Box, RefreshCw } from "lucide-react";

const FRAMES = [
  { id: "cyber", name: "Cyber Neon", ring: "border-cyan-400 shadow-[0_0_25px_#22d3ee]", badge: "LIVE", color: "#22d3ee" },
  { id: "mythic", name: "Conqueror Gold", ring: "border-amber-400 shadow-[0_0_25px_#fbbf24]", badge: "PRO", color: "#fbbf24" },
  { id: "inferno", name: "Hellfire Ring", ring: "border-rose-500 shadow-[0_0_25px_#f43f5e]", badge: "HOT", color: "#f43f5e" },
  { id: "void", name: "Phantom Purple", ring: "border-purple-400 shadow-[0_0_25px_#c084fc]", badge: "VIP", color: "#c084fc" },
];video: "/frames/vip.mp4"{ id: "void", name: "Phantom Purple", ring: "border-purple-400 shadow-[0_0_25px_#c084fc]", badge: "VIP", color: "#c084fc", video: "/frames/vip.mp4" },

type Effect3D = "orbit" | "pop" | "swing" | "off";

export default function StudioTab({ username }: { username: string }) {
  const [selectedFrame, setSelectedFrame] = useState(FRAMES[0]);
  const [effect3D, setEffect3D] = useState<Effect3D>("orbit");
  const [isVideo, setIsVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgElementRef = useRef<HTMLImageElement | null>(null);
  const effectRef = useRef<Effect3D>(effect3D);

  useEffect(() => {
    effectRef.current = effect3D;
  }, [effect3D]);

  // Load default avatar graphic on mount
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
      imgElementRef.current = img;
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }, []);

  // WebGL Naked-Eye 3D Depth-Parallax Renderer (3.0s Seamless Loop)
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
    const fs = `
      precision mediump float;
      uniform sampler2D u_img;
      uniform sampler2D u_depth;
      uniform vec2 u_offset;
      uniform float u_zoom;
      varying vec2 v_uv;
      void main() {
        vec2 centered = (v_uv - 0.5) / u_zoom + 0.5;
        float d = texture2D(u_depth, centered).r;
        vec2 parallax = centered + u_offset * (d - 0.35);
        gl_FragColor = texture2D(u_img, clamp(parallax, 0.002, 0.998));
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

    let lastImg: HTMLImageElement | null = null;
    let rafId: number;
    const start = performance.now();

    const buildDepthMap = (img: HTMLImageElement) => {
      const off = document.createElement("canvas");
      off.width = 256;
      off.height = 256;
      const ctx = off.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 256, 256);
      const data = ctx.getImageData(0, 0, 256, 256).data;
      const out = ctx.createImageData(256, 256);

      for (let y = 0; y < 256; y++) {
        for (let x = 0; x < 256; x++) {
          const idx = (y * 256 + x) * 4;
          const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
          const dx = (x - 128) / 128;
          const dy = (y - 118) / 128;
          const radial = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * 0.92);
          const depth = Math.min(255, Math.round((radial * 0.72 + lum * 0.28) * 255));
          out.data[idx] = depth;
          out.data[idx + 1] = depth;
          out.data[idx + 2] = depth;
          out.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(out, 0, 0);
      return off;
    };

    const draw = (now: number) => {
      const currentImg = imgElementRef.current;
      if (currentImg && currentImg.complete && currentImg !== lastImg) {
        lastImg = currentImg;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, imgTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, currentImg);

        const depthCanvas = buildDepthMap(currentImg);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, depthTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, depthCanvas);
      }

      // Exact 3.0-second seamless loop phase (2 * PI every 3000ms)
      const phase = (((now - start) % 3000) / 3000) * Math.PI * 2;
      const mode = effectRef.current;

      let ox = 0;
      let oy = 0;
      let zoom = 1.08;

      if (mode === "orbit") {
        ox = Math.cos(phase) * 0.055;
        oy = Math.sin(phase) * 0.045;
        zoom = 1.12;
      } else if (mode === "pop") {
        ox = Math.sin(phase) * 0.025;
        oy = Math.cos(phase) * 0.02;
        zoom = 1.11 + Math.sin(phase) * 0.05;
      } else if (mode === "swing") {
        ox = Math.sin(phase) * 0.07;
        oy = 0;
        zoom = 1.11;
      } else {
        zoom = 1.02;
      }

      gl.uniform2f(uOffset, ox, oy);
      gl.uniform1f(uZoom, zoom);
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
        imgElementRef.current = img;
      };
      img.src = url;
    }
  };

  // Export 3.0-Second Seamless 3D Loop Video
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
        link.download = `veloframe-3d-${username.toLowerCase()}.webm`;
        link.click();
        setIsExporting(false);
        setProgress(100);
      };

      recorder.start();
      const t0 = Date.now();
      const interval = setInterval(() => {
        setProgress(Math.min(99, Math.round(((Date.now() - t0) / 3000) * 100)));
      }, 100);

      setTimeout(() => {
        clearInterval(interval);
        if (recorder.state !== "inactive") recorder.stop();
      }, 3000);
    } catch {
      const link = document.createElement("a");
      link.download = `veloframe-3d-${username.toLowerCase()}.png`;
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
            <Box className="w-3.5 h-3.5" /> Naked-Eye 3D Engine
          </span>
          <span className="ios-glass-btn px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white/80">
            3.0s Loop
          </span>
        </div>
FRAMES.map((f) => ...) button):
Replace the static <span className={w-7 h-7 rounded-full border-2 shrink-0 ${f.ring}} /> with a <video> preview when f.video exists (or keep <video src="/frames/vip.mp4" autoPlay loop muted playsInline className="w-8 h-8 rounded-full object-cover border border-purple-400 shrink-0" /> for the VIP item
        {/* Circular Avatar Stage with Live Frame */}
        <div className="relative w-44 h-44 mx-auto my-2 flex items-center justify-center">
          <div className={`absolute inset-0 rounded-full border-[5px] ${selectedFrame.ring} animate-spin-slow`} />
          <div className="w-36 h-36 rounded-full overflow-hidden bg-black/70 border border-white/20 relative z-10">
            {isVideo && videoUrl ? (
              <video src={videoUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
            ) : (
              <canvas ref={glCanvasRef} width={360} height={360} className="w-full h-full object-cover" />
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

        {/* Hypic 3D Motion Selector */}
        {!isVideo && (
          <div className="grid grid-cols-4 gap-1.5 mt-4">
            {[
              { id: "orbit", label: "3D Orbit" },
              { id: "pop", label: "3D Pop" },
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
          className="ios-glass-btn w-full mt-3 py-3.5 rounded-2xl text-sm font-bold text-cyan-200 flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" /> Upload Photo (Auto-3D) or Video
        </button>

        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <button
            onClick={handleExport3SecLoop}
            disabled={isExporting}
            className="ios-glass-btn py-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5 bg-gradient-to-r from-cyan-500/30 to-purple-500/30"
          >
            {isExporting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> {progress}%
              </>
            ) : (
              <>
                <Download className="w-4 h-4" /> Export 3s 3D Video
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

      {/* Animated Frame Selector */}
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
