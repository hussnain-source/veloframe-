"use client";

import React, { useState, useEffect, useRef } from "react";
import { BUILTIN_PETS, STORE_PETS, PetSettingsState } from "../lib/pets";

type FloatingPetProps = {
  settings: PetSettingsState;
  onOpenSettings: () => void;
};

export default function FloatingPet({ settings, onOpenSettings }: FloatingPetProps) {
  const allPets = [...BUILTIN_PETS, ...STORE_PETS];
  const pet = allPets.find((p) => p.id === settings.activePetId) ?? BUILTIN_PETS[6];

  const [pos, setPos] = useState({ x: 260, y: 420 });
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [isSignatureActive, setIsSignatureActive] = useState(false);
  const [isSleeping, setIsSleeping] = useState(false);

  const draggingRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);
  const lastTapRef = useRef(0);
  const longPressTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const phraseIdxRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setPos({
      x: Math.max(16, window.innerWidth - 92),
      y: Math.min(window.innerHeight - 170, Math.max(120, Math.round(window.innerHeight * 0.52))),
    });
  }, []);

  const showSpeech = (text: string) => {
    if (!settings.speechBubbles) return;
    setBubbleText(text);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    const durationMs = Math.round(2200 * (settings.bubbleTime || 1));
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubbleText(null);
    }, durationMs);
  };

  useEffect(() => {
    if (!settings.enabled) return;
    const sleepMap: Record<string, number | null> = {
      "30s": 30000,
      "50s": 50000,
      "2m": 120000,
      "5m": 300000,
      never: null,
    };
    const ms = sleepMap[settings.fallsAsleepAfter];
    setIsSleeping(false);
    if (!ms) return;
    const timer = window.setTimeout(() => {
      setIsSleeping(true);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [settings.enabled, settings.fallsAsleepAfter, pos.x, pos.y, bubbleText]);

  useEffect(() => {
    if (!settings.enabled || !settings.wanderAround || isSleeping) return;
    const intervalMs =
      settings.tricksFrequency === "often"
        ? 4500
        : settings.tricksFrequency === "normal"
        ? 8000
        : settings.tricksFrequency === "rare"
        ? 14000
        : 0;
    if (!intervalMs) return;

    const timer = window.setInterval(() => {
      if (draggingRef.current || typeof window === "undefined") return;
      const maxX = Math.max(24, window.innerWidth - 96);
      const maxY = Math.max(100, window.innerHeight - 180);
      setPos({
        x: Math.round(24 + Math.random() * (maxX - 24)),
        y: Math.round(100 + Math.random() * (maxY - 100)),
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [settings.enabled, settings.wanderAround, settings.tricksFrequency, isSleeping]);

  if (!settings.enabled) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    movedRef.current = false;
    setIsSleeping(false);
    offsetRef.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);

    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      if (!movedRef.current) {
        onOpenSettings();
      }
    }, 650);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || typeof window === "undefined") return;
    movedRef.current = true;
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    const maxX = Math.max(12, window.innerWidth - 76);
    const maxY = Math.max(60, window.innerHeight - 130);
    setPos({
      x: Math.min(maxX, Math.max(12, e.clientX - offsetRef.current.x)),
      y: Math.min(maxY, Math.max(60, e.clientY - offsetRef.current.y)),
    });
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    if (!movedRef.current) {
      if (settings.vibrateOnTouch && typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(18);
      }

      const now = Date.now();
      if (now - lastTapRef.current < 320) {
        setIsSignatureActive(true);
        showSpeech(`${pet.signatureMoveLabel}! ✨`);
        window.setTimeout(() => setIsSignatureActive(false), 900);
      } else {
        const line = pet.phrases[phraseIdxRef.current % pet.phrases.length];
        phraseIdxRef.current += 1;
        showSpeech(line);
      }
      lastTapRef.current = now;
    }
  };

  const basePx = 64 * settings.size;

  return (
    <div
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        opacity: settings.opacity / 100,
        zIndex: 50,
      }}
      className="fixed select-none touch-none transition-transform duration-300"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {bubbleText && settings.speechBubbles && (
        <div className="mb-2 -translate-x-1/4 whitespace-nowrap rounded-2xl bg-slate-900/95 border border-white/20 px-3 py-1.5 text-xs font-bold text-white shadow-xl">
          {bubbleText}
        </div>
      )}

      <div
        style={{ width: `${basePx}px`, height: `${basePx}px` }}
        className={`relative rounded-full flex items-center justify-center bg-slate-900/80 border border-white/20 shadow-lg cursor-grab active:cursor-grabbing ${
          isSignatureActive ? "scale-125 ring-2 ring-cyan-300" : "hover:scale-105"
        }`}
      >
        <span style={{ fontSize: `${Math.round(basePx * 0.56)}px` }}>
          {isSleeping ? "😴" : pet.emoji}
        </span>
      </div>
    </div>
  );
}
