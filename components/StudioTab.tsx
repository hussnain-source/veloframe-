"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Upload,
  Download,
  Share2,
  Crown,
  Check,
  Box,
  RefreshCw,
  Sparkles,
  Send,
  AlertCircle,
  Link2,
} from "lucide-react";
import {
  FRAMES,
  PLATFORMS,
  RING_MASK_STYLE,
  LOOP_DURATION_MS,
  ConnectedPlatformsMap,
  ExportedClip,
  pickSupportedVideoMimeType,
  extensionForMimeType,
  shareClipWithWebShare,
} from "../lib/veloframe";

type Effect3D = "pop3d" | "orbit" | "swing" | "off";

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

function prepareSquareImageCanvas(img: HTMLImageElement, targetSize = 512): HTMLCanvasElement | null {
  if (!img.naturalWidth || !img.naturalHeight) return null;
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);
  return canvas;
}

function buildSmoothDepthMap(source: HTMLCanvasElement): HTMLCanvasElement | null {
  const size = 128;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d");
  if (!ctx) return null;

  if ("filter" in ctx) {
    ctx.filter = "blur(8px)";
  }
  ctx.drawImage(source, 0, 0, size, size);
  if ("filter" in ctx) {
    ctx.filter = "none";
  }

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
}

function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  borderColor: string
) {
  ctx.save();
  ctx.font = "800 16px -apple-system, BlinkMacSystemFont, sans-serif";
  const metrics = ctx.measureText(text);
  const padX = 16;
  const width = metrics.width + padX * 2;
  const height = 28;
  const x = cx - width / 2;
  const y = cy - height / 2;
  const r = height / 2;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  ctx.fillStyle = "rgba(0, 0, 0, 0.88)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

export default function StudioTab({
  username,
  selectedFrameId,
  onSelectFrameId,
  connectedPlatforms,
  exportedClip,
  onExportedClip,
  onOpenConnectTab,
  isSharedPreview = false,
}: StudioTabProps) {
  const selectedFrame = FRAMES.find((f) => f.id === selectedFrameId) ?? FRAMES[0];

  const [effect3D, setEffect3D] = useState<Effect3D>("pop3d");
  const [hasMedia, setHasMedia] = useState(false);
  const [isVideo, setIsVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing3D, setIsProcessing3D] = useState(false);
  const [loadingText, setLoadingText] = useState("Preparing 3D Depth...");
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [shareState, setShareState] = useState<"idle" | "copied" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameVideoRef = useRef<HTMLVideoElement | null>(null);
  const userVideoRef = useRef<HTMLVideoElement | null>(null);
  const preparedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const depthCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const needsTextureSyncRef = useRef<boolean>(false);
  const effectRef = useRef<Effect3D>(effect3D);
  const processingTimersRef = useRef<number[]>([]);
  const shareTimerRef = useRef<number | null>(null);
  const exportTimersRef = useRef<{ interval?: number; timeout?: number; raf?: number }>({});
  const recorderRef = useRef<MediaRecorder | null>(null);
  const videoUrlRef = useRef<string | null>(null);

  useEffect(() => {
    effectRef.current = effect3D;
  }, [effect3D]);

  useEffect(() => {
    videoUrlRef.current = videoUrl;
  }, [videoUrl]);

  const clearProcessingTimers = useCallback(() => {
    for (const id of processingTimersRef.current) {
      window.clearTimeout(id);
    }
    processingTimersRef.current = [];
  }, []);

  const clearExportResources = useCallback(() => {
    if (exportTimersRef.current.interval !== undefined) {
      window.clearInterval(exportTimersRef.current.interval);
    }
    if (exportTimersRef.current.timeout !== undefined) {
      window.clearTimeout(exportTimersRef.current.timeout);
    }
    if (exportTimersRef.current.raf !== undefined) {
      cancelAnimationFrame(exportTimersRef.current.raf);
    }
    exportTimersRef.current = {};

    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // Ignore stop errors during teardown
      }
    }
    recorderRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      clearProcessingTimers();
      clearExportResources();
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      if (videoUrlRef.current) {
        URL.revokeObjectURL(videoUrlRef.current);
      }
    };
  }, [clearProcessingTimers, clearExportResources]);

  const applyImageWithDepth = (img: HTMLImageElement) => {
    clearProcessingTimers();
    const prepared = prepareSquareImageCanvas(img, 512);
    const depth = prepared ? buildSmoothDepthMap(prepared) : null;

    if (!prepared || !depth) {
      setErrorMessage("Could not process this image on your browser canvas.");
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setIsProcessing3D(true);
    setLoadingText("Analyzing Subject & Depth...");

    preparedCanvasRef.current = prepared;
    depthCanvasRef.current = depth;
    needsTextureSyncRef.current = true;
    setHasMedia(true);

    const t1 = window.setTimeout(() => {
      setLoadingText("Applying Clean Pop 3D...");
    }, 280);
    const t2 = window.setTimeout(() => {
      setIsProcessing3D(false);
    }, 700);
    processingTimersRef.current = [t1, t2];
  };

  useEffect(() => {
    if (isVideo || !hasMedia) return;
    const canvas = glCanvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true });
    if (!gl) {
      setWebglUnavailable(true);
      return;
    }
    setWebglUnavailable(false);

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
      varying vec2 v_uv;

      void main() {
        vec2 p = (v_uv - 0.5) / u_zoom + 0.5;
        float d = texture2D(u_depth, clamp(p, 0.02, 0.98)).r;

        float popScale = 1.0 - (d - 0.5) * u_pop;
        vec2 lifted = (p - 0.5) * popScale + 0.5;
        vec2 displaced = lifted + u_offset * (0.35 - d * 0.35);

        gl_FragColor = texture2D(u_img, clamp(displaced, 0.01, 0.99));
      }
    `;

    const compile = (type: number, src: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vsShader = compile(gl.VERTEX_SHADER, vs);
    const fsShader = compile(gl.FRAGMENT_SHADER, fs);
    const prog = gl.createProgram();

    if (!vsShader || !fsShader || !prog) {
      if (vsShader) gl.deleteShader(vsShader);
      if (fsShader) gl.deleteShader(fsShader);
      if (prog) gl.deleteProgram(prog);
      setWebglUnavailable(true);
      return;
    }

    gl.attachShader(prog, vsShader);
    gl.attachShader(prog, fsShader);
    gl.linkProgram(prog);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteShader(vsShader);
      gl.deleteShader(fsShader);
      gl.deleteProgram(prog);
      setWebglUnavailable(true);
      return;
    }

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const makeTex = (unit: number) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    };

    const imgTex = makeTex(0);
    const depthTex = makeTex(1);
    gl.uniform1i(gl.getUniformLocation(prog, "u_img"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "u_depth"), 1);

    const uOffset = gl.getUniformLocation(prog, "u_offset");
    const uZoom = gl.getUniformLocation(prog, "u_zoom");
    const uPop = gl.getUniformLocation(prog, "u_pop");

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      if (needsTextureSyncRef.current && preparedCanvasRef.current && depthCanvasRef.current) {
        needsTextureSyncRef.current = false;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, imgTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, preparedCanvasRef.current);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, depthTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, depthCanvasRef.current);
      }

      const phase = (((now - start) % LOOP_DURATION_MS) / LOOP_DURATION_MS) * Math.PI * 2;
      const wave = 0.5 - 0.5 * Math.cos(phase);
      const mode = effectRef.current;

      let ox = 0;
      let oy = 0;
      let zoom = 1.12;
      let pop = 0.0;

      if (mode === "pop3d") {
        ox = Math.sin(phase) * 0.032;
        oy = Math.sin(phase * 2) * 0.012;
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
        zoom = 1.0;
      }

      gl.uniform2f(uOffset, ox, oy);
      gl.uniform1f(uZoom, zoom);
      gl.uniform1f(uPop, pop);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      gl.deleteTexture(imgTex);
      gl.deleteTexture(depthTex);
      gl.deleteBuffer(buf);
      gl.deleteShader(vsShader);
      gl.deleteShader(fsShader);
      gl.deleteProgram(prog);
    };
  }, [isVideo, hasMedia]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setErrorMessage(null);
    setStatusMessage(null);
    onExportedClip(null);

    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = null;
    }

    const url = URL.createObjectURL(file);

    if (file.type.startsWith("video/")) {
      setIsVideo(true);
      setVideoUrl(url);
      setHasMedia(true);
      setIsProcessing3D(false);
    } else if (file.type.startsWith("image/")) {
      setIsVideo(false);
      setVideoUrl(null);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        applyImageWithDepth(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setErrorMessage("Could not load that image. Please try a JPG, PNG, or WebP photo.");
      };
      img.src = url;
    } else {
      URL.revokeObjectURL(url);
      setErrorMessage("Unsupported file type. Please choose a photo or video.");
    }
  };

  const triggerDownload = (url: string, filename: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport3SecLoop = () => {
    if (isExporting || !hasMedia) return;

    const innerSource: HTMLCanvasElement | HTMLVideoElement | null = isVideo
      ? userVideoRef.current
      : glCanvasRef.current || preparedCanvasRef.current;

    if (!innerSource) {
      setErrorMessage("Media preview is not ready yet. Please wait a moment and try again.");
      return;
    }

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 540;
    exportCanvas.height = 540;
    const ctx = exportCanvas.getContext("2d");

    if (!ctx) {
      setErrorMessage("Your browser could not initialize the export canvas.");
      return;
    }

    const drawCompositeFrame = () => {
      const size = 540;
      const center = size / 2;
      const outerR = 248;
      const innerR = 204;

      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = "#05070e";
      ctx.fillRect(0, 0, size, size);

      // Outer animated frame video clipped to ring
      const frameVid = frameVideoRef.current;
      if (frameVid && frameVid.readyState >= 2 && frameVid.videoWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(center, center, outerR, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(frameVid, center - outerR, center - outerR, outerR * 2, outerR * 2);
        ctx.restore();
      }

      // Outer neon border glow
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, outerR, 0, Math.PI * 2);
      ctx.lineWidth = 10;
      ctx.strokeStyle = selectedFrame.color;
      ctx.shadowColor = selectedFrame.color;
      ctx.shadowBlur = 22;
      ctx.stroke();
      ctx.restore();

      // Inner avatar media (3D WebGL canvas or center-cropped video)
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, innerR, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "#080a12";
      ctx.fillRect(center - innerR, center - innerR, innerR * 2, innerR * 2);

      if (isVideo && userVideoRef.current && userVideoRef.current.readyState >= 2) {
        const uv = userVideoRef.current;
        const side = Math.min(uv.videoWidth, uv.videoHeight);
        if (side > 0) {
          const sx = (uv.videoWidth - side) / 2;
          const sy = (uv.videoHeight - side) / 2;
          ctx.drawImage(
            uv,
            sx,
            sy,
            side,
            side,
            center - innerR,
            center - innerR,
            innerR * 2,
            innerR * 2
          );
        }
      } else if (glCanvasRef.current && !webglUnavailable) {
        ctx.drawImage(
          glCanvasRef.current,
          center - innerR,
          center - innerR,
          innerR * 2,
          innerR * 2
        );
      } else if (preparedCanvasRef.current) {
        ctx.drawImage(
          preparedCanvasRef.current,
          center - innerR,
          center - innerR,
          innerR * 2,
          innerR * 2
        );
      }
      ctx.restore();

      // Inner rim border
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, innerR, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.stroke();
      ctx.restore();

      // Bottom tier badge pill
      drawRoundedPill(ctx, center, center + outerR - 8, `● ${selectedFrame.badge}`, selectedFrame.color);
    };

    if (typeof exportCanvas.captureStream !== "function" || typeof MediaRecorder === "undefined") {
      drawCompositeFrame();
      const pngUrl = exportCanvas.toDataURL("image/png");
      triggerDownload(pngUrl, `veloframe-${username.toLowerCase()}.png`);
      setStatusMessage("Video recording is unsupported on this browser — downloaded a PNG snapshot instead.");
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setIsExporting(true);
    setProgress(0);
    clearExportResources();

    const renderLoop = () => {
      drawCompositeFrame();
      exportTimersRef.current.raf = requestAnimationFrame(renderLoop);
    };
    drawCompositeFrame();
    exportTimersRef.current.raf = requestAnimationFrame(renderLoop);

    try {
      const stream = exportCanvas.captureStream(30);
      const chosenMime = pickSupportedVideoMimeType();
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;

      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      recorder.onerror = () => {
        clearExportResources();
        setIsExporting(false);
        setProgress(0);
        setErrorMessage("Video encoding failed on this device. Try another browser or export mode.");
      };

      recorder.onstop = () => {
        clearExportResources();
        stream.getTracks().forEach((t) => t.stop());

        const mimeType = recorder.mimeType || chosenMime || "video/webm";
        const blob = new Blob(chunks, { type: mimeType });
        if (blob.size === 0) {
          setIsExporting(false);
          setProgress(0);
          setErrorMessage("Export produced an empty video file. Please try again.");
          return;
        }

        const ext = extensionForMimeType(mimeType);
        const filename = `veloframe-3s-${username.toLowerCase()}.${ext}`;
        const clipUrl = URL.createObjectURL(blob);

        onExportedClip({
          url: clipUrl,
          blob,
          
