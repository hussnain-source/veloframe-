"use client";

import React, { useState, useEffect } from "react";
import { User, Sparkles, Check, LogOut } from "lucide-react";

type WallpaperOption = {
  id: string;
  label: string;
};

const WALLPAPERS: WallpaperOption[] = [
  { id: "black-hole", label: "Black Hole" },
  { id: "adapt-eclipse", label: "ADAPT Eclipse" },
  { id: "shadow-king", label: "Shadow King" },
  { id: "ios-aurora", label: "iOS Aurora" },
];

const PROFILE_STORAGE_KEY = "veloframe_profile_state_v1";

export default function ProfileTab({
  username,
  onUsernameChange,
  wallpaper,
  onWallpaperChange,
}: {
  username: string;
  onUsernameChange?: (nextName: string) => void;
  wallpaper?: string;
  onWallpaperChange?: (nextWallpaper: string) => void;
}) {
  const [handleInput, setHandleInput] = useState(username);
  const [emailInput, setEmailInput] = useState("");
  const [selectedWallpaper, setSelectedWallpaper] = useState(wallpaper || WALLPAPERS[0].id);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setHandleInput(username);
  }, [username]);

  useEffect(() => {
    if (wallpaper) {
      setSelectedWallpaper(wallpaper);
    }
  }, [wallpaper]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.handle) {
          setHandleInput(parsed.handle);
          onUsernameChange?.(parsed.handle);
        }
        if (typeof parsed.email === "string") setEmailInput(parsed.email);
        if (typeof parsed.isSignedIn === "boolean") setIsSignedIn(parsed.isSignedIn);
        if (parsed.wallpaper) {
          setSelectedWallpaper(parsed.wallpaper);
          onWallpaperChange?.(parsed.wallpaper);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [onUsernameChange, onWallpaperChange]);

  const persistState = (nextHandle: string, nextEmail: string, nextSignedIn: boolean, nextWall: string) => {
    try {
      localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({
          handle: nextHandle,
          email: nextEmail,
          isSignedIn: nextSignedIn,
          wallpaper: nextWall,
        })
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = handleInput.trim().replace(/^@+/, "") || "HUXNAIN_BRAND";
    setHandleInput(cleaned);
    setIsSignedIn(true);
    onUsernameChange?.(cleaned);
    persistState(cleaned, emailInput.trim(), true, selectedWallpaper);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleSelectWallpaper = (id: string) => {
    setSelectedWallpaper(id);
    onWallpaperChange?.(id);
    persistState(handleInput, emailInput, isSignedIn, id);
  };

  const handleSignOut = () => {
    setIsSignedIn(false);
    persistState(handleInput, emailInput, false, selectedWallpaper);
  };

  return (
    <div className="space-y-4 pb-24">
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

        <div className="text-sm font-bold text-white mb-3">@{handleInput}</div>

        <form onSubmit={handleSaveProfile} className="space-y-2.5">
          <input
            type="text"
            value={handleInput}
            onChange={(e) => setHandleInput(e.target.value)}
            placeholder="Enter your username..."
            className="w-full rounded-2xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
          />
          <input
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="Enter your email..."
            className="w-full rounded-2xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
          />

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

            {isSignedIn && (
              <button
                type="button"
                onClick={handleSignOut}
                className="ios-glass-btn px-3.5 py-2.5 rounded-2xl text-xs font-bold text-white/80 flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-purple-300" />
          <h2 className="text-sm font-bold text-white">Live Wallpaper Theme</h2>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {WALLPAPERS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => handleSelectWallpaper(w.id)}
              className={`ios-glass-btn py-2.5 px-3 rounded-2xl text-xs font-bold text-left ${
                selectedWallpaper === w.id
                  ? "ring-1 ring-cyan-400 text-cyan-200 bg-white/15"
                  : "text-white/75"
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
