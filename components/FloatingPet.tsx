"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { BUILTIN_PETS, STORE_PETS, PetSettingsState } from "../lib/pets";

type PackFrame = { i: number; ms: number };
type PackAnim = { sheet: string; frameW: number; frameH: number; cols: number; frames: PackFrame[]; loop?: boolean };
type PackJson = {
  canvas: { w: number; h: number };
  anchor?: { x: number; baseline: number };
  animations: Record<string, PackAnim>;
  states?: Record<string, string[]>;
  reactions?: Record<string, string>;
};

type FloatingPetProps = {
  settings: PetSettingsState;
  onOpenSettings: () => void;
};

type AnimState = "idle" | "walk" | "hop" | "spin" | "wiggle" | "flip" | "shake" | "sleep" | "signature";

const rand = (min: number, max: number) => Math.round(min + Math.random() * (max - min));

export default function FloatingPet({ settings, onOpenSettings }: FloatingPetProps) {
  const allPets = [...BUILTIN_PETS, ...STORE_PETS];
  const pet = allPets.find((p) => p.id === settings.activePetId) ?? BUILTIN_PETS.find((p) => p.id === "mist") ?? BUILTIN_PETS[0];

  const [pos, setPos] = useState({ x: 260, y: 420 });
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [anim, setAnim] = useState<AnimState>("idle");
  const [facing, setFacing] = useState<1 | -1>(1);
  const [isSleeping, setIsSleeping] = useState(false);
  const [popKey, setPopKey] = useState(0);

  // Sprite-pack (AntiGem-style) state
  const [pack, setPack] = useState<PackJson | null>(null);
  const [packAnim, setPackAnim] = useState<string>("idle");
  const [packFrame, setPackFrame] = useState(0);
  const packRef = useRef<PackJson | null>(null);
  const packTimerRef = useRef<number | null>(null);
  const packAnimRef = useRef<string>("idle");

  const draggingRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);
  const lastTapRef = useRef(0);
  const longPressTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const phraseIdxRef = useRef(0);
  const idleActionRef = useRef<number | null>(null);
  const wanderRef = useRef<number | null>(null);
  const sleepRef = useRef<number | null>(null);
  const animResetRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setPos({
      x: Math.max(16, window.innerWidth - 100),
      y: Math.min(window.innerHeight - 180, Math.max(120, Math.round(window.innerHeight * 0.58))),
    });
  }, []);

  // Load sprite pack (if this pet has one)
  useEffect(() => {
    let cancelled = false;
    setPack(null);
    packRef.current = null;
    setPackAnim("idle");
    packAnimRef.current = "idle";
    setPackFrame(0);
    if (!pet.packSrc) return;
    (async () => {
      try {
        const res = await fetch(`${pet.packSrc}/pack.json`, { cache: "force-cache" });
        if (!res.ok) return;
        const data = (await res.json()) as PackJson;
        if (!cancelled && data && data.animations) {
          packRef.current = data;
          setPack(data);
        }
      } catch {
        // fall back to emoji pet
      }
    })();
    return () => { cancelled = true; };
  }, [pet.packSrc, pet.id]);

  const playPack = useCallback((name: string, force = false) => {
    const p = packRef.current;
    if (!p || !p.animations[name]) return;
    if (!force && packAnimRef.current === name) return;
    packAnimRef.current = name;
    setPackAnim(name);
    setPackFrame(0);
  }, []);

  // Drive sprite animation frames
  useEffect(() => {
    const p = packRef.current;
    if (!p) return;
    const anim = p.animations[packAnim] || p.animations["idle"];
    if (!anim || !anim.frames || anim.frames.length === 0) return;
    const frame = anim.frames[Math.min(packFrame, anim.frames.length - 1)];
    const ms = Math.max(40, frame?.ms ?? 180);
    packTimerRef.current = window.setTimeout(() => {
      const next = packFrame + 1;
      if (next < anim.frames.length) {
        setPackFrame(next);
      } else {
        const loops = anim.loop !== false;
        if (loops) {
          setPackFrame(0);
        } else {
          // return to idle (or sleeping idle)
          const fallback = isSleeping ? "sleeping" : "idle";
          packAnimRef.current = fallback;
          setPackAnim(fallback);
          setPackFrame(0);
        }
      }
    }, ms);
    return () => { if (packTimerRef.current) window.clearTimeout(packTimerRef.current); };
  }, [pack, packAnim, packFrame, isSleeping]);

  const clearTimer = (ref: React.MutableRefObject<number | null>) => {
    if (ref.current) { window.clearTimeout(ref.current); ref.current = null; }
  };

  const showSpeech = useCallback((text: string) => {
    if (!settings.speechBubbles) return;
    setBubbleText(text);
    clearTimer(bubbleTimerRef);
    const durationMs = Math.round(2400 * (settings.bubbleTime || 1));
    bubbleTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setBubbleText(null);
    }, durationMs);
  }, [settings.speechBubbles, settings.bubbleTime]);

  const triggerAnim = useCallback((next: AnimState, ms = 900) => {
    setAnim(next);
    setPopKey((k) => k + 1);
    clearTimer(animResetRef);
    if (next !== "sleep" && next !== "idle") {
      animResetRef.current = window.setTimeout(() => {
        if (mountedRef.current) setAnim("idle");
      }, ms);
    }
  }, []);

  const wake = useCallback(() => {
    setIsSleeping(false);
    setAnim((a) => (a === "sleep" ? "idle" : a));
    if (packRef.current) playPack("idle", true);
  }, [playPack]);

  useEffect(() => {
    if (!settings.enabled) return;
    const sleepMap: Record<string, number | null> = { "30s": 30000, "50s": 50000, "2m": 120000, "5m": 300000, never: null };
    const ms = sleepMap[settings.fallsAsleepAfter];
    clearTimer(sleepRef);
    setIsSleeping(false);
    if (!ms) return;
    sleepRef.current = window.setTimeout(() => {
      if (mountedRef.current && !draggingRef.current) {
        setIsSleeping(true);
        setAnim("sleep");
        setBubbleText(null);
        if (packRef.current) playPack("sleeping", true);
      }
    }, ms);
    return () => clearTimer(sleepRef);
  }, [settings.enabled, settings.fallsAsleepAfter, pos.x, pos.y, bubbleText, settings.activePetId, popKey, playPack]);

  useEffect(() => {
    if (!settings.enabled || !settings.wanderAround || isSleeping) return;
    const intervalMs = settings.tricksFrequency === "often" ? 4200 : settings.tricksFrequency === "normal" ? 7500 : settings.tricksFrequency === "rare" ? 14000 : 0;
    if (!intervalMs) return;
    wanderRef.current = window.setInterval(() => {
      if (draggingRef.current || typeof window === "undefined" || !mountedRef.current) return;
      const maxX = Math.max(24, window.innerWidth - 100);
      const maxY = Math.max(120, window.innerHeight - 190);
      const nextX = rand(24, maxX);
      const nextY = rand(120, maxY);
      setFacing(nextX < pos.x ? -1 : 1);
      setAnim("walk");
      if (packRef.current) playPack(packRef.current.animations["roam"] ? "roam" : "working", true);
      setPos({ x: nextX, y: nextY });
      window.setTimeout(() => { if (mountedRef.current && !draggingRef.current) { setAnim("idle"); if (packRef.current) playPack("idle", true); } }, 900);
    }, intervalMs);
    return () => { if (wanderRef.current) window.clearInterval(wanderRef.current); };
  }, [settings.enabled, settings.wanderAround, settings.tricksFrequency, isSleeping, pos.x, playPack]);

  useEffect(() => {
    if (!settings.enabled || isSleeping) return;
    const intervalMs = settings.tricksFrequency === "often" ? 5000 : settings.tricksFrequency === "normal" ? 9000 : settings.tricksFrequency === "rare" ? 16000 : 0;
    if (!intervalMs) return;
    const tricks: AnimState[] = ["hop", "wiggle", "spin", "flip", "shake"];
    const packTricks = ["dance", "love", "wave", "spin", "munch", "idle_blink"];
    idleActionRef.current = window.setInterval(() => {
      if (draggingRef.current || !mountedRef.current) return;
      const roll = Math.random();
      if (roll < 0.45) {
        const t = tricks[Math.floor(Math.random() * tricks.length)];
        triggerAnim(t, t === "spin" ? 1000 : 900);
        if (packRef.current) {
          const choices = packTricks.filter((n) => !!packRef.current?.animations[n]);
          if (choices.length) playPack(choices[Math.floor(Math.random() * choices.length)], true);
        }
        if (settings.reactToActions && Math.random() < 0.5) showSpeech(pet.phrases[phraseIdxRef.current++ % pet.phrases.length]);
      } else if (roll < 0.75 && settings.speechBubbles) {
        showSpeech(pet.phrases[phraseIdxRef.current++ % pet.phrases.length]);
      } else {
        triggerAnim("hop", 700);
        if (packRef.current && packRef.current.animations["tapRight"]) playPack("tapRight", true);
      }
    }, intervalMs);
    return () => { if (idleActionRef.current) window.clearInterval(idleActionRef.current); };
  }, [settings.enabled, settings.tricksFrequency, isSleeping, pet, settings.reactToActions, settings.speechBubbles, showSpeech, triggerAnim, playPack]);

  useEffect(() => () => {
    [bubbleTimerRef, longPressTimerRef, animResetRef, sleepRef].forEach((r) => { if (r.current) window.clearTimeout(r.current as number); });
    if (idleActionRef.current) window.clearInterval(idleActionRef.current);
    if (wanderRef.current) window.clearInterval(wanderRef.current);
  }, []);

  if (!settings.enabled) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    movedRef.current = false;
    wake();
    offsetRef.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
    clearTimer(longPressTimerRef);
    longPressTimerRef.current = window.setTimeout(() => {
      if (!movedRef.current) {
        if (settings.vibrateOnTouch && typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(20);
        onOpenSettings();
      }
    }, 650);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || typeof window === "undefined") return;
    const dx = e.clientX - (pos.x + offsetRef.current.x);
    if (Math.abs(dx) > 2) setFacing(dx < 0 ? -1 : 1);
    movedRef.current = true;
    clearTimer(longPressTimerRef);
    const maxX = Math.max(8, window.innerWidth - 84);
    const maxY = Math.max(60, window.innerHeight - 140);
    setPos({ x: Math.min(maxX, Math.max(8, e.clientX - offsetRef.current.x)), y: Math.min(maxY, Math.max(60, e.clientY - offsetRef.current.y)) });
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    clearTimer(longPressTimerRef);
    if (!movedRef.current) {
      if (settings.vibrateOnTouch && typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(12);
      const now = Date.now();
      if (now - lastTapRef.current < 320) {
        triggerAnim("signature", 1100);
        showSpeech(`${pet.signatureMoveLabel}! ✨`);
        if (packRef.current) playPack(packRef.current.animations["spin"] ? "spin" : "attention", true);
      } else {
        const tapAnims: AnimState[] = ["hop", "wiggle", "shake"];
        triggerAnim(tapAnims[Math.floor(Math.random() * tapAnims.length)], 700);
        showSpeech(pet.phrases[phraseIdxRef.current++ % pet.phrases.length]);
        if (packRef.current) {
          const side = Math.random() < 0.5 ? "tapLeft" : "tapRight";
          playPack(packRef.current.animations[side] ? side : "attention", true);
        }
      }
      lastTapRef.current = now;
    } else {
      setAnim("idle");
      if (packRef.current) playPack("idle", true);
    }
  };

  const basePx = Math.round(72 * settings.size);
  const emojiPx = Math.round(basePx * 0.78);
  const sleeping = isSleeping || anim === "sleep";

  const animClass = (() => {
    if (sleeping) return "pet-sleep";
    switch (anim) {
      case "walk": return "pet-walk";
      case "hop": return "pet-hop";
      case "spin": return "pet-spin-once";
      case "wiggle": return "pet-wiggle";
      case "flip": return "pet-flip";
      case "shake": return "pet-shake";
      case "signature": return pet.motion === "spin" ? "pet-spin-once" : pet.motion === "bounce" ? "pet-hop" : pet.motion === "pulse" ? "pet-pulse" : "pet-flip";
      default:
        switch (pet.motion) {
          case "bounce": return "pet-idle-bounce";
          case "wiggle": return "pet-idle-wiggle";
          case "spin": return "pet-idle-spin";
          case "pulse": return "pet-idle-pulse";
          case "drift": return "pet-idle-drift";
          case "float":
          default: return "pet-idle-float";
        }
    }
  })();

  // Sprite rendering
  const activePackAnim = pack ? (pack.animations[packAnim] ? packAnim : "idle") : null;
  const packAnimDef = pack && activePackAnim ? pack.animations[activePackAnim] : null;
  const packFrameDef = packAnimDef ? packAnimDef.frames[Math.min(packFrame, packAnimDef.frames.length - 1)] : null;
  const spriteSize = Math.round(basePx * 1.35);
  const frameW = packAnimDef?.frameW ?? 32;
  const frameH = packAnimDef?.frameH ?? 32;
  const frameIndex = packFrameDef?.i ?? 0;
  const cols = packAnimDef?.cols ?? 1;
  const col = frameIndex % cols;
  const row = Math.floor(frameIndex / cols);
  const scale = spriteSize / frameW;
  const sheetW = cols * frameW;
  const totalFrames = Math.max(1, packAnimDef?.frames?.length ?? 1);
  const rows = Math.max(1, Math.ceil(totalFrames / cols));
  const sheetH = rows * frameH;
  const bgX = -col * frameW * scale;
  const bgY = -row * frameH * scale;

  return (
    <div
      style={{ left: `${pos.x}px`, top: `${pos.y}px`, opacity: settings.opacity / 100, zIndex: 50 }}
      className="fixed select-none touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {bubbleText && settings.speechBubbles && !sleeping && (
        <div className="absolute left-1/2 -translate-x-1/2 -top-2 -translate-y-full pointer-events-none">
          <div
            className="relative max-w-[180px] rounded-2xl px-3 py-2 text-[11px] font-semibold text-white shadow-2xl border"
            style={{ backgroundColor: "rgba(15,23,42,0.96)", borderColor: `${pet.accent}66` }}
          >
            <span className="block leading-snug text-center whitespace-normal">{bubbleText}</span>
            <span
              className="absolute left-1/2 -bottom-[6px] h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b"
              style={{ backgroundColor: "rgba(15,23,42,0.96)", borderColor: `${pet.accent}66` }}
            />
          </div>
        </div>
      )}

      <div
        key={popKey}
        className={`relative flex items-center justify-center cursor-grab active:cursor-grabbing ${animClass}`}
        style={{ width: `${basePx}px`, height: `${basePx}px` }}
        aria-label={`${pet.name} pet`}
        title={`${pet.name} — tap to chat, double-tap for ${pet.signatureMoveLabel}, hold for settings`}
      >
        <div
          className="absolute inset-0 rounded-full blur-xl"
          style={{ backgroundColor: pet.accent, opacity: sleeping ? 0.08 : 0.22, transform: "scale(0.9)" }}
        />
        <div
          className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full blur-[3px]"
          style={{ width: `${basePx * 0.55}px`, height: `${basePx * 0.16}px`, backgroundColor: "rgba(0,0,0,0.35)" }}
        />
        {pack && packAnimDef ? (
          <div
            aria-hidden="true"
            style={{
              width: `${spriteSize}px`,
              height: `${spriteSize}px`,
              backgroundImage: `url(${pet.packSrc}/${packAnimDef.sheet})`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: `${bgX}px ${bgY}px`,
              backgroundSize: `${sheetW * scale}px ${sheetH * scale}px`,
              imageRendering: "pixelated",
              transform: `scaleX(${facing})`,
              filter: sleeping ? "grayscale(0.2) brightness(0.85)" : `drop-shadow(0 6px 10px ${pet.accent}55)`,
              transition: "transform 0.12s ease",
            }}
          />
        ) : (
          <span
            style={{
              fontSize: `${emojiPx}px`,
              lineHeight: 1,
              transform: `scaleX(${facing})`,
              filter: sleeping ? "grayscale(0.2) brightness(0.85)" : `drop-shadow(0 6px 10px ${pet.accent}55)`,
              transition: "transform 0.15s ease",
            }}
          >
            {sleeping ? "😴" : pet.emoji}
          </span>
        )}

        {anim === "signature" && (
          <>
            <span className="absolute -top-1 -right-1 text-sm pet-sparkle">✨</span>
            <span className="absolute -top-2 left-0 text-xs pet-sparkle" style={{ animationDelay: "0.1s" }}>✨</span>
            <span className="absolute top-0 -left-2 text-xs pet-sparkle" style={{ animationDelay: "0.2s" }}>💫</span>
          </>
        )}

        {sleeping && <span className="absolute -top-3 right-0 text-xs text-white/80 pet-zzz">z z z</span>}
      </div>

      <div className="mt-0.5 flex justify-center pointer-events-none">
        <span
          className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wide"
          style={{ color: pet.accent, backgroundColor: "rgba(2,6,23,0.55)", border: `1px solid ${pet.accent}33` }}
        >
          {pet.name}
        </span>
      </div>

      <style jsx>{`
        @keyframes pet-idle-float { 0%,100%{ transform: translateY(0px) rotate(0deg);} 50%{ transform: translateY(-7px) rotate(1deg);} }
        @keyframes pet-idle-bounce { 0%,100%{ transform: translateY(0px) scale(1);} 35%{ transform: translateY(-8px) scale(1.03,0.97);} 55%{ transform: translateY(0px) scale(0.97,1.03);} }
        @keyframes pet-idle-wiggle { 0%,100%{ transform: rotate(0deg) translateY(0);} 25%{ transform: rotate(-5deg) translateY(-2px);} 75%{ transform: rotate(5deg) translateY(-2px);} }
        @keyframes pet-idle-spin { 0%{ transform: rotate(0deg);} 100%{ transform: rotate(360deg);} }
        @keyframes pet-idle-pulse { 0%,100%{ transform: scale(1);} 50%{ transform: scale(1.06);} }
        @keyframes pet-idle-drift { 0%,100%{ transform: translate(0,0) rotate(0deg);} 25%{ transform: translate(4px,-6px) rotate(3deg);} 50%{ transform: translate(0,-2px) rotate(0deg);} 75%{ transform: translate(-4px,-5px) rotate(-3deg);} }
        @keyframes pet-walk { 0%,100%{ transform: translateY(0) rotate(0deg);} 25%{ transform: translateY(-4px) rotate(-6deg);} 75%{ transform: translateY(-4px) rotate(6deg);} }
        @keyframes pet-hop { 0%{ transform: translateY(0) scale(1,1);} 20%{ transform: translateY(2px) scale(1.1,0.9);} 45%{ transform: translateY(-18px) scale(0.95,1.05);} 70%{ transform: translateY(0) scale(1.05,0.95);} 100%{ transform: translateY(0) scale(1,1);} }
        @keyframes pet-spin-once { 0%{ transform: rotate(0deg) scale(1);} 50%{ transform: rotate(180deg) scale(1.15);} 100%{ transform: rotate(360deg) scale(1);} }
        @keyframes pet-wiggle { 0%,100%{ transform: rotate(0deg);} 15%{ transform: rotate(-14deg);} 30%{ transform: rotate(14deg);} 45%{ transform: rotate(-10deg);} 60%{ transform: rotate(10deg);} 75%{ transform: rotate(-6deg);} 90%{ transform: rotate(6deg);} }
        @keyframes pet-flip { 0%{ transform: perspective(200px) rotateY(0deg) translateY(0);} 40%{ transform: perspective(200px) rotateY(180deg) translateY(-14px);} 100%{ transform: perspective(200px) rotateY(360deg) translateY(0);} }
        @keyframes pet-shake { 0%,100%{ transform: translateX(0);} 20%{ transform: translateX(-5px) rotate(-4deg);} 40%{ transform: translateX(5px) rotate(4deg);} 60%{ transform: translateX(-4px) rotate(-3deg);} 80%{ transform: translateX(4px) rotate(3deg);} }
        @keyframes pet-pulse { 0%,100%{ transform: scale(1); filter: brightness(1);} 50%{ transform: scale(1.18); filter: brightness(1.2);} }
        @keyframes pet-sleep { 0%,100%{ transform: translateY(0) scale(1);} 50%{ transform: translateY(2px) scale(0.98);} }
        @keyframes pet-sparkle { 0%{ transform: scale(0.4) translateY(0); opacity: 0;} 30%{ opacity: 1;} 100%{ transform: scale(1.2) translateY(-10px); opacity: 0;} }
        @keyframes pet-zzz { 0%{ transform: translateY(0) scale(0.8); opacity: 0.2;} 50%{ transform: translateY(-6px) scale(1); opacity: 1;} 100%{ transform: translateY(-12px) scale(0.9); opacity: 0;} }
        .pet-idle-float { animation: pet-idle-float 2.8s ease-in-out infinite; }
        .pet-idle-bounce { animation: pet-idle-bounce 1.9s ease-in-out infinite; }
        .pet-idle-wiggle { animation: pet-idle-wiggle 2.2s ease-in-out infinite; }
        .pet-idle-spin { animation: pet-idle-spin 6s linear infinite; }
        .pet-idle-pulse { animation: pet-idle-pulse 2.4s ease-in-out infinite; }
        .pet-idle-drift { animation: pet-idle-drift 3.4s ease-in-out infinite; }
        .pet-walk { animation: pet-walk 0.35s ease-in-out infinite; }
        .pet-hop { animation: pet-hop 0.7s ease-out; }
        .pet-spin-once { animation: pet-spin-once 0.9s ease-in-out; }
        .pet-wiggle { animation: pet-wiggle 0.8s ease-in-out; }
        .pet-flip { animation: pet-flip 0.8s ease-in-out; }
        .pet-shake { animation: pet-shake 0.55s ease-in-out; }
        .pet-pulse { animation: pet-pulse 0.7s ease-in-out; }
        .pet-sleep { animation: pet-sleep 2.6s ease-in-out infinite; }
        .pet-sparkle { animation: pet-sparkle 0.9s ease-out forwards; }
        .pet-zzz { animation: pet-zzz 1.8s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
