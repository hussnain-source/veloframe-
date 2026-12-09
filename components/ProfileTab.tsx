"use client";

import React, { useState, useEffect, useRef } from "react";
import { User, Sparkles, Check, RotateCcw } from "lucide-react";
import {
  WALLPAPERS,
  DEFAULT_USERNAME,
  sanitizeUsername,
} from "../lib/veloframe";

export default function ProfileTab({
  username,
  email,
  isSignedIn,
  wallpaper,
  onSaveProfile,
  onSelectWallpaper,
  onResetProfile,
}: {
  username: string;
  email: string;
  isSignedIn: boolean;
  wallpaper: string;
  onSaveProfile: (nextHandle: string, nextEmail: string) => void;
  onSelectWallpaper: (nextWallpaper: string) => void;
  onResetProfile: () => void;
}) {
  const [handleInput, setHandleInput] = useState(username);
  const [emailInput, setEmailInput] = useState(email);
  const [savedNotice, setSavedNotice] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setHandleInput(username);
  }, [username]);

  useEffect(() => {
    setEmailInput(email);
  }, [email]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedHandle = sanitizeUsername(handleInput);
    const trimmedEmail = emailInput.trim();

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("Please enter a valid email address or leave it blank.");
      return;
    }

    setFormError(null);
    setHandleInput(cleanedHandle);
    setEmailInput(trimmedEmail);
    onSaveProfile(cleanedHandle, trimmedEmail);

    setSavedNotice(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const previewHandle = sanitizeUsername(handleInput || DEFAULT_USERNAME);

  return (
    <div className="space-y-4">
      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-cyan-300" />
            <h2 className="text-sm font-bold text-white">Creator Profile</h2>
          </div>
          <span className="ios-glass-btn px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white/80">
            {isSignedIn ? "Active" : "Guest"}
          </span>
        </div>

        <div className="text-sm font-bold text-white mb-3">@{previewHandle}</div>

        <form onSubmit={handleSave} className="space-y-2.5">
          <input
            type="text"
            value={handleInput}
            onChange={(e) => setHandleInput(e.target.value)}
            placeholder="Enter your username..."
            maxLength={24}
            className="w-full rounded-2xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
          />
          <input
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="Enter your email (optional)..."
            className="w-full rounded-2xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
          />

          {formError && (
            <div className="text-[11px] text-rose-300 px-1">{formError}</div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              className="ios-glass-btn flex-1 py-2.5 rounded-2xl text-xs font-extrabold text-cyan-200 flex items-center justify-center gap-1.5"
            >
              {savedNotice ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Saved
                </>
              ) : (
                "Save Profile"
              )}
            </button>

            <button
              type="button"
              onClick={onResetProfile}
              className="ios-glass-btn px-3.5 py-2.5 rounded-2xl text-xs font-bold text-white/80 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </form>
      </div>

      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-300" />
            <h2 className="text-sm font-bold text-white">Background Theme</h2>
          </div>
          <span className="text-[10px] text-white/55">{WALLPAPERS.length} Themes</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {WALLPAPERS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => onSelectWallpaper(w.id)}
              className={`ios-glass-btn p-2.5 rounded-2xl text-left flex items-center gap-2.5 ${
                wallpaper === w.id
                  ? "ring-2 ring-cyan-400 text-cyan-200 bg-white/15"
                  : "text-white/80"
              }`}
            >
              {w.imageSrc ? (
                <img
                  src={w.imageSrc}
                  alt={w.label}
                  className="w-9 h-9 rounded-xl object-cover border border-white/20 shrink-0"
                />
              ) : w.videoSrc ? (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-800 to-black border border-white/20 flex items-center justify-center text-[9px] font-extrabold text-cyan-300 shrink-0">
                  LIVE
                </div>
              ) : (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500/50 via-purple-500/50 to-emerald-400/40 border border-white/20 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{w.label}</div>
                <div className="text-[10px] text-white/55 truncate">{w.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
