"use client";

import React, { useState, useEffect } from "react";
import {
  Home,
  Compass,
  Link2,
  User,
  Zap,
  CheckCircle2,
  LogIn,
  Shield,
  RefreshCw,
} from "lucide-react";
import StudioTab from "@/components/StudioTab";
import PrivacyGate from "@/components/PrivacyGate";

const WALLPAPERS = [
  { id: "bg1", name: "Black Hole", src: "/wallpapers/bg1.mp4" },
  { id: "bg2", name: "ADAPT Eclipse", src: "/wallpapers/bg2.mp4" },
  { id: "bg3", name: "Shadow King", src: "/wallpapers/bg3.mp4" },
  { id: "aurora", name: "iOS Aurora", src: null },
];

const EXPLORE_ITEMS = [
  { user: "AERO_KING", frame: "Cyber Neon", ring: "border-cyan-400", video: "/frames/cyber.webm" },
  { user: "ZARA_PLAYS", frame: "Phantom Purple", ring: "border-purple-400", video: "/frames/vip.mp4" },
  { user: "PRO_SNIPER", frame: "Conqueror Gold", ring: "border-amber-400", video: "/frames/mythic.webm" },
  { user: "NOVA_LIVE", frame: "Hellfire Ring", ring: "border-rose-500", video: "/frames/inferno.mp4" },
];

export default function VeloFrameApp() {
  const [activeTab, setActiveTab] = useState<"home" | "explore" | "connect" | "profile">("home");
  const [showPrivacyGate, setShowPrivacyGate] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("HUXNAIN_BRAND");
  const [usernameInput, setUsernameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [connectedApps, setConnectedApps] = useState<string[]>(["Telegram"]);
  const [bgIndex, setBgIndex] = useState<number>(0);

  useEffect(() => {
    const hideGate = localStorage.getItem("veloframe_hide_privacy");
    if (!hideGate) {
      setShowPrivacyGate(true);
    }

    const saved = localStorage.getItem("veloframe_bg_idx");
    if (saved !== null) {
      const parsed = Number(saved);
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed < WALLPAPERS.length) {
        setBgIndex(parsed);
      }
    }
  }, []);

  const handleAcceptPrivacy = (dontShowAgain: boolean) => {
    if (dontShowAgain) {
      localStorage.setItem("veloframe_hide_privacy", "true");
    }
    setShowPrivacyGate(false);
  };

  const cycleWallpaper = () => {
    setBgIndex((prev) => {
      const next = (prev + 1) % WALLPAPERS.length;
      localStorage.setItem("veloframe_bg_idx", String(next));
      return next;
    });
  };

  const currentWallpaper = WALLPAPERS[bgIndex];

  const toggleApp = (app: string) => {
    setConnectedApps((prev) =>
      prev.includes(app) ? prev.filter((a) => a !== app) : [...prev, app]
    );
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    const cleanName = usernameInput.trim() || emailInput.split("@")[0];
    setUsername(cleanName.toUpperCase());
    setIsLoggedIn(true);
  };

  return (
    <div className="relative min-h-screen pb-28 overflow-hidden">
      {showPrivacyGate && <PrivacyGate onAccept={handleAcceptPrivacy} />}

      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#03040a]">
        {currentWallpaper.src ? (
          <>
            <video
              key={currentWallpaper.src}
              src={currentWallpaper.src}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-85 scale-105"
            />
            <div className="absolute inset-0 bg-black/35" />
          </>
        ) : (
          <>
            <div className="aurora-blob-1 absolute -top-20 -left-20 w-80 h-80 rounded-full bg-cyan-500/30 blur-[90px]" />
            <div className="aurora-blob-2 absolute top-1/3 -right-20 w-96 h-96 rounded-full bg-purple-600/30 blur-[100px]" />
            <div className="aurora-blob-3 absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-blue-600/25 blur-[95px]" />
          </>
        )}
      </div>

      <header className="sticky top-0 z-30 px-4 pt-3">
        <div className="ios-glass max-w-md mx-auto rounded-full px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-400 to-purple-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-sm tracking-tight">VeloFrame</span>
          </div>
          <button
            onClick={() => setActiveTab("profile")}
            className="ios-glass-btn px-3 py-1 rounded-full text-[11px] font-bold text-cyan-200"
          >
            {isLoggedIn ? `@${username}` : "Sign In"}
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-4">
        {activeTab === "home" && <StudioTab username={username} />}

        {activeTab === "explore" && (
          <div className="space-y-4">
            <div className="ios-glass rounded-[28px] p-5">
              <h2 className="text-lg font-extrabold">Explore Live Avatars</h2>
              <p className="text-xs text-white/60 mt-0.5">Trending creator frames in your region</p>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {EXPLORE_ITEMS.map((item) => (
                  <div key={item.user} className="ios-glass rounded-2xl p-4 text-center">
                    {item.video ? (
                      <video
                        src={item.video}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className={`w-16 h-16 mx-auto rounded-full object-cover border-4 ${item.ring} mb-2.5`}
                      />
                    ) : (
                      <div
                        className={`w-16 h-16 mx-auto rounded-full border-4 ${item.ring} bg-white/5 mb-2.5 animate-pulse`}
                      />
                    )}
                    <div className="text-xs font-bold text-white">@{item.user}</div>
                    <div className="text-[10px] text-white/60 mb-3">{item.frame}</div>
                    <button
                      onClick={() => setActiveTab("home")}
                      className="ios-glass-btn w-full py-1.5 rounded-xl text-[11px] font-bold text-cyan-200"
                    >
                      Try Frame
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "connect" && (
          <div className="ios-glass rounded-[28px] p-5 space-y-3">
            <h2 className="text-lg font-extrabold">Connected Platforms</h2>
            <p className="text-xs text-white/60">Sync your live avatar or bio card across apps</p>
            {[
              { name: "Telegram", desc: "Direct Animated Video Profile Sync" },
              { name: "Discord", desc: "Live Nitro GIF & Server Avatar" },
              { name: "WhatsApp", desc: "Smart Live Bio Card Bridge" },
              { name: "Instagram", desc: "Interactive Profile Bio Link" },
            ].map((p) => {
              const active = connectedApps.includes(p.name);
              return (
                <div key={p.name} className="ios-glass rounded-2xl p-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-white">{p.name}</div>
                    <div className="text-[11px] text-white/60">{p.desc}</div>
                  </div>
                  <button
                    onClick={() => toggleApp(p.name)}
                    className={`ios-glass-btn px-3.5 py-1.5 rounded-full text-xs font-bold ${
                      active ? "text-emerald-300 border-emerald-400/50" : "text-white"
                    }`}
                  >
                    {active ? "Connected" : "Connect"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "profile" && (
          <div className="ios-glass rounded-[28px] p-6 relative">
            <button
              type="button"
              onClick={cycleWallpaper}
              title="Change Live Wallpaper"
              className="ios-glass-btn absolute top-4 left-4 z-20 flex items-center gap-1.5 px-2.5 py-2 rounded-full text-cyan-200 hover:text-white"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="text-[10px] font-bold tracking-wide">{currentWallpaper.name}</span>
            </button>

            {!isLoggedIn ? (
              <form onSubmit={handleLogin} className="space-y-4 pt-8">
                <div className="text-center">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-500 flex items-center justify-center mb-3">
                    <LogIn className="w-7 h-7 text-white" />
                  </div>
                  <h2 className="text-xl font-extrabold">VeloFrame ID</h2>
                  <p className="text-xs text-white/60 mt-1">Sign in to save frames & sync accounts</p>
                </div>
                <input
                  type="text"
                  required
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Enter your username..."
                  maxLength={16}
                  className="w-full ios-glass rounded-2xl px-4 py-3 text-sm text-white placeholder-white/40 focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your email..."
                  className="w-full ios-glass rounded-2xl px-4 py-3 text-sm text-white placeholder-white/40 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  placeholder="Create password..."
                  className="w-full ios-glass rounded-2xl px-4 py-3 text-sm text-white placeholder-white/40 focus:outline-none"
                />
                <button
                  type="submit"
                  className="ios-glass-btn w-full py-3.5 rounded-2xl text-sm font-extrabold text-white bg-gradient-to-r from-cyan-500/40 to-purple-500/40"
                >
                  Continue to Account
                </button>
              </form>
            ) : (
              <div className="text-center space-y-4 pt-8">
                <div className="w-20 h-20 mx-auto rounded-full border-4 border-cyan-400 bg-white/10 flex items-center justify-center">
                  <Shield className="w-8 h-8 text-cyan-300" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold">@{username}</h2>
                  <span className="inline-flex items-center gap-1 mt-1 px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold text-emerald-300">
                    <CheckCircle2 className="w-3 h-3" /> Soft-Launch Beta Pass (Free)
                  </span>
                </div>
                <div className="ios-glass rounded-2xl p-4 text-left text-xs space-y-1.5 text-white/80">
                  <div>
                    • Active Live Wallpaper: <b>{currentWallpaper.name}</b>
                  </div>
                  <div>
                    • 60FPS Live Frame Rendering: <b>Unlocked</b>
                  </div>
                  <div>
                    • Connected Platforms: <b>{connectedApps.length} Active</b>
                  </div>
                </div>
                <button
                  onClick={() => setIsLoggedIn(false)}
                  className="ios-glass-btn w-full py-3 rounded-2xl text-xs font-bold text-rose-300"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <nav className="fixed bottom-4 left-0 right-0 z-40 px-4">
        <div className="ios-glass max-w-md mx-auto rounded-full p-2 grid grid-cols-4 gap-1">
          {[
            { id: "home", label: "Studio", icon: Home },
            { id: "explore", label: "Explore", icon: Compass },
            { id: "connect", label: "Connect", icon: Link2 },
            { id: "profile", label: "Profile", icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex flex-col items-center justify-center py-2 rounded-full transition ${
                  active ? "ios-glass-btn text-cyan-300" : "text-white/60 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-bold mt-0.5">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
