"use client";

import React, { useState, useEffect, useRef } from "react";
import { Home, Compass, Link2, User, Zap, Image as ImageIcon } from "lucide-react";
import StudioTab from "../components/StudioTab";
import ExploreTab from "../components/ExploreTab";
import ConnectTab from "../components/ConnectTab";
import ProfileTab from "../components/ProfileTab";
import PrivacyGate from "../components/PrivacyGate";
import ConnectPopup from "../components/ConnectPopup";
import {
  FRAMES,
  WALLPAPERS,
  DEFAULT_USERNAME,
  DEFAULT_WALLPAPER_ID,
  STORAGE_KEYS,
  ConnectedPlatformsMap,
  ConnectedPlatformState,
  ExportedClip,
  sanitizeUsername,
  readStorageJson,
  writeStorageJson,
  normalizeConnectedPlatforms,
} from "../lib/veloframe";

type TabId = "studio" | "explore" | "connect" | "profile";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("studio");
  const [showPrivacyGate, setShowPrivacyGate] = useState(false);
  const [showConnectPopup, setShowConnectPopup] = useState(false);
  const [connectNotice, setConnectNotice] = useState<string | null>(null);

  const [username, setUsername] = useState(DEFAULT_USERNAME);
  const [email, setEmail] = useState("");
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [wallpaper, setWallpaper] = useState(DEFAULT_WALLPAPER_ID);
  const [selectedFrameId, setSelectedFrameId] = useState(FRAMES[0].id);
  const [connectedPlatforms, setConnectedPlatforms] = useState<ConnectedPlatformsMap>({});
  const [exportedClip, setExportedClip] = useState<ExportedClip | null>(null);
  const [isSharedPreview, setIsSharedPreview] = useState(false);

  const exportedClipUrlRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      const hideGate = localStorage.getItem(STORAGE_KEYS.privacyAccepted);
      if (hideGate !== "true") {
        setShowPrivacyGate(true);
      }
      const promptSeen = localStorage.getItem(STORAGE_KEYS.connectPromptSeen);
      if (promptSeen !== "true") {
        setShowConnectPopup(true);
      }
    } catch {
      // Ignore storage errors
    }

    const savedProfile = readStorageJson(STORAGE_KEYS.profile);
    if (savedProfile) {
      if (typeof savedProfile.handle === "string" && savedProfile.handle.trim()) {
        setUsername(sanitizeUsername(savedProfile.handle));
      }
      if (typeof savedProfile.email === "string") {
        setEmail(savedProfile.email);
      }
      if (typeof savedProfile.isSignedIn === "boolean") {
        setIsSignedIn(savedProfile.isSignedIn);
      }
      if (
        typeof savedProfile.wallpaper === "string" &&
        WALLPAPERS.some((w) => w.id === savedProfile.wallpaper)
      ) {
        setWallpaper(savedProfile.wallpaper);
      }
    }

    const savedPlatforms = readStorageJson(STORAGE_KEYS.connected);
    if (savedPlatforms) {
      setConnectedPlatforms(normalizeConnectedPlatforms(savedPlatforms));
    }

    const params = new URLSearchParams(window.location.search);
    const sharedUser = params.get("u");
    const sharedFrame = params.get("f");
    const tumblrStatus = params.get("tumblr");
    const tumblrHandleParam = params.get("handle");

    if (sharedUser && sharedUser.trim()) {
      setUsername(sanitizeUsername(sharedUser));
      setIsSharedPreview(true);
    }
    if (sharedFrame && FRAMES.some((f) => f.id === sharedFrame)) {
      setSelectedFrameId(sharedFrame);
    }

    if (tumblrStatus) {
      if (tumblrStatus === "connected") {
        const rawHandle = (tumblrHandleParam ?? "").trim();
        const tumblrHandle = rawHandle ? sanitizeUsername(rawHandle) : "";
        setConnectedPlatforms((prev) => {
          const updated: ConnectedPlatformsMap = {
            ...prev,
            tumblr: { enabled: true, handle: tumblrHandle },
          };
          writeStorageJson(STORAGE_KEYS.connected, updated);
          return updated;
        });
        setConnectNotice(
          tumblrHandle
            ? `Logged in with Tumblr as @${tumblrHandle}.`
            : "Logged in with Tumblr. Your account is now connected."
        );
        setActiveTab("connect");
        try {
          localStorage.setItem(STORAGE_KEYS.connectPromptSeen, "true");
        } catch {
          // Ignore storage errors
        }
        setShowConnectPopup(false);
      } else if (tumblrStatus === "disconnected") {
        setConnectedPlatforms((prev) => {
          const updated: ConnectedPlatformsMap = {
            ...prev,
            tumblr: { enabled: false, handle: "" },
          };
          writeStorageJson(STORAGE_KEYS.connected, updated);
          return updated;
        });
        setConnectNotice("Tumblr has been disconnected.");
        setActiveTab("connect");
      } else if (tumblrStatus === "not_configured") {
        setConnectNotice(
          "Tumblr login is not configured yet. Add TUMBLR_CLIENT_ID and TUMBLR_CLIENT_SECRET in your Vercel environment variables."
        );
        setActiveTab("connect");
      } else {
        setConnectNotice("Tumblr login could not be completed. Please try again.");
        setActiveTab("connect");
      }

      params.delete("tumblr");
      params.delete("handle");
      const remainingQuery = params.toString();
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}${remainingQuery ? `?${remainingQuery}` : ""}`
      );
    }
  }, []);

  useEffect(() => {
    return () => {
      if (exportedClipUrlRef.current) {
        URL.revokeObjectURL(exportedClipUrlRef.current);
      }
    };
  }, []);

  const handleSetExportedClip = (nextClip: ExportedClip | null) => {
    if (exportedClipUrlRef.current && exportedClipUrlRef.current !== nextClip?.url) {
      URL.revokeObjectURL(exportedClipUrlRef.current);
    }
    exportedClipUrlRef.current = nextClip?.url ?? null;
    setExportedClip(nextClip);
  };

  const handleAcceptPrivacy = (dontShowAgain: boolean) => {
    if (dontShowAgain) {
      try {
        localStorage.setItem(STORAGE_KEYS.privacyAccepted, "true");
      } catch {
        // Ignore storage errors
      }
    }
    setShowPrivacyGate(false);
  };

  const markConnectPromptSeen = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.connectPromptSeen, "true");
    } catch {
      // Ignore storage errors
    }
  };

  const handleConnectPopupConnect = () => {
    markConnectPromptSeen();
    setShowConnectPopup(false);
  };

  const handleConnectPopupClose = () => {
    markConnectPromptSeen();
    setShowConnectPopup(false);
  };

  const handleSaveProfile = (nextHandle: string, nextEmail: string) => {
    setUsername(nextHandle);
    setEmail(nextEmail);
    setIsSignedIn(true);
    writeStorageJson(STORAGE_KEYS.profile, {
      handle: nextHandle,
      email: nextEmail,
      isSignedIn: true,
      wallpaper,
    });
  };

  const handleSelectWallpaper = (nextWallpaper: string) => {
    setWallpaper(nextWallpaper);
    writeStorageJson(STORAGE_KEYS.profile, {
      handle: username,
      email,
      isSignedIn,
      wallpaper: nextWallpaper,
    });
  };

  const handleResetProfile = () => {
    setUsername(DEFAULT_USERNAME);
    setEmail("");
    setIsSignedIn(false);
    setWallpaper(DEFAULT_WALLPAPER_ID);
    try {
      localStorage.removeItem(STORAGE_KEYS.profile);
    } catch {
      // Ignore storage errors
    }
  };

  const handleUpdatePlatform = (id: string, next: ConnectedPlatformState) => {
    setConnectedPlatforms((prev) => {
      const updated = { ...prev, [id]: next };
      writeStorageJson(STORAGE_KEYS.connected, updated);
      return updated;
    });
  };

  const handleSelectFrameAndOpenStudio = (frameId: string) => {
    if (FRAMES.some((f) => f.id === frameId)) {
      setSelectedFrameId(frameId);
    }
    setActiveTab("studio");
  };

  const currentWallpaper =
    WALLPAPERS.find((w) => w.id === wallpaper) ?? WALLPAPERS[0];

  const handleCycleWallpaper = () => {
    const idx = WALLPAPERS.findIndex((w) => w.id === currentWallpaper.id);
    const next = WALLPAPERS[(idx + 1) % WALLPAPERS.length];
    handleSelectWallpaper(next.id);
  };

  const navItems: { id: TabId; label: string; icon: typeof Home }[] = [
    { id: "studio", label: "Studio", icon: Home },
    { id: "explore", label: "Explore", icon: Compass },
    { id: "connect", label: "Connect", icon: Link2 },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {showPrivacyGate && <PrivacyGate onAccept={handleAcceptPrivacy} />}
      {showConnectPopup && !showPrivacyGate && (
        <ConnectPopup onConnect={handleConnectPopupConnect} onClose={handleConnectPopupClose} />
      )}

      {/* Live Wallpaper Layer */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#03040a]">
        {currentWallpaper.imageSrc ? (
          <>
            <img
              key={currentWallpaper.imageSrc}
              src={currentWallpaper.imageSrc}
              alt={currentWallpaper.label}
              className="bg-kenburns w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70" />
          </>
        ) : currentWallpaper.videoSrc ? (
          <>
            <video
              key={currentWallpaper.videoSrc}
              src={currentWallpaper.videoSrc}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover opacity-80 scale-105"
            />
            <div className="absolute inset-0 bg-black/45" />
          </>
        ) : (
          <>
            <div className="aurora-blob-1 absolute -top-20 -left-20 w-80 h-80 rounded-full bg-cyan-500/30 blur-[90px]" />
            <div className="aurora-blob-2 absolute top-1/3 -right-20 w-96 h-96 rounded-full bg-purple-600/30 blur-[100px]" />
            <div className="aurora-blob-3 absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-emerald-500/20 blur-[90px]" />
          </>
        )}
      </div>

      <main className="max-w-md mx-auto min-h-screen px-4 pt-4 pb-28">
        {/* Top Bar */}
        <header className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-white leading-none">
                VeloFrame
              </div>
              <div className="text-[10px] text-cyan-200/75 mt-0.5">
                @{username}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCycleWallpaper}
            title="Tap to switch background theme"
            className="ios-glass-btn px-3 py-1.5 rounded-full text-[10px] font-bold text-white/90 flex items-center gap-1.5"
          >
            <ImageIcon className="w-3 h-3 text-amber-300" />
            <span>{currentWallpaper.label}</span>
          </button>
        </header>

        {connectNotice && (
          <div className="ios-glass rounded-2xl px-4 py-3 mb-4 flex items-start justify-between gap-3 text-[11px] text-cyan-100">
            <span>{connectNotice}</span>
            <button
              type="button"
              onClick={() => setConnectNotice(null)}
              className="text-white/50 hover:text-white/80 shrink-0"
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        {/* Keep StudioTab mounted across tab switches so uploaded media and WebGL state persist */}
        <div className={activeTab === "studio" ? "block" : "hidden"}>
          <StudioTab
            username={username}
            selectedFrameId={selectedFrameId}
            onSelectFrameId={setSelectedFrameId}
            connectedPlatforms={connectedPlatforms}
            exportedClip={exportedClip}
            onExportedClip={handleSetExportedClip}
            onOpenConnectTab={() => setActiveTab("connect")}
            isSharedPreview={isSharedPreview}
          />
        </div>

        {activeTab === "explore" && (
          <ExploreTab onSelectFrameAndOpenStudio={handleSelectFrameAndOpenStudio} />
        )}

        {activeTab === "connect" && (
          <ConnectTab
            username={username}
            connectedPlatforms={connectedPlatforms}
            onUpdatePlatform={handleUpdatePlatform}
            exportedClip={exportedClip}
            onGoToStudio={() => setActiveTab("studio")}
          />
        )}

        {activeTab === "profile" && (
          <ProfileTab
            username={username}
            email={email}
            isSignedIn={isSignedIn}
            wallpaper={wallpaper}
            onSaveProfile={handleSaveProfile}
            onSelectWallpaper={handleSelectWallpaper}
            onResetProfile={handleResetProfile}
          />
        )}
      </main>

      <nav className="fixed bottom-4 left-0 right-0 z-40 px-4 pointer-events-none">
        <div className="ios-glass max-w-md mx-auto rounded-full p-1.5 grid grid-cols-4 gap-1 pointer-events-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-2 rounded-full transition ${
                  isActive
                    ? "bg-white/20 text-cyan-200 shadow-inner"
                    : "text-white/65 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
