"use client";

import React, { useState, useEffect } from "react";
import { Menu, X, PawPrint, User, Palette, Sparkles } from "lucide-react";
import StudioTab from "../components/StudioTab";
import ExploreTab from "../components/ExploreTab";
import ConnectTab from "../components/ConnectTab";
import ProfileTab from "../components/ProfileTab";
import FloatingPet from "../components/FloatingPet";
import PetsModal from "../components/PetsModal";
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
import {
  PetSettingsState,
  loadPetSettings,
  savePetSettings,
} from "../lib/pets";

type TabId = "studio" | "explore" | "connect" | "profile";

interface SavedProfileData {
  handle?: string;
  email?: string;
  isSignedIn?: boolean;
  wallpaper?: string;
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("studio");
  const [username, setUsername] = useState<string>(DEFAULT_USERNAME);
  const [email, setEmail] = useState<string>("");
  const [isSignedIn, setIsSignedIn] = useState<boolean>(false);
  const [wallpaper, setWallpaper] = useState<string>(DEFAULT_WALLPAPER_ID);
  const [selectedFrameId, setSelectedFrameId] = useState<string>(FRAMES[0].id);
  const [connectedPlatforms, setConnectedPlatforms] = useState<ConnectedPlatformsMap>({});
  const [exportedClip, setExportedClip] = useState<ExportedClip | null>(null);
  const [petSettings, setPetSettings] = useState<PetSettingsState>(() => loadPetSettings());
  const [petsModalOpen, setPetsModalOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const savedProfile = readStorageJson<SavedProfileData>(STORAGE_KEYS.profile);
    let nextHandle = DEFAULT_USERNAME;
    let nextEmail = "";
    let nextSignedIn = false;
    let nextWallpaper = DEFAULT_WALLPAPER_ID;

    if (savedProfile) {
      if (typeof savedProfile.handle === "string" && savedProfile.handle.trim()) {
        nextHandle = sanitizeUsername(savedProfile.handle);
      }
      if (typeof savedProfile.email === "string") {
        nextEmail = savedProfile.email;
      }
      if (typeof savedProfile.isSignedIn === "boolean") {
        nextSignedIn = savedProfile.isSignedIn;
      }
      if (
        typeof savedProfile.wallpaper === "string" &&
        WALLPAPERS.some((w) => w.id === savedProfile.wallpaper)
      ) {
        nextWallpaper = savedProfile.wallpaper;
      }
    }

    setUsername(nextHandle);
    setEmail(nextEmail);
    setIsSignedIn(nextSignedIn);
    setWallpaper(nextWallpaper);

    const savedConnected = readStorageJson<unknown>(STORAGE_KEYS.connected);
    setConnectedPlatforms(normalizeConnectedPlatforms(savedConnected));
    setPetSettings(loadPetSettings());
  }, []);

  const persistProfile = (
    nextHandle: string,
    nextEmail: string,
    nextSignedIn: boolean,
    nextWallpaper: string
  ) => {
    writeStorageJson(STORAGE_KEYS.profile, {
      handle: nextHandle,
      email: nextEmail,
      isSignedIn: nextSignedIn,
      wallpaper: nextWallpaper,
    });
  };

  const handleSaveProfile = (nextHandleRaw: string, nextEmailRaw: string) => {
    const cleaned = sanitizeUsername(nextHandleRaw);
    const trimmedEmail = nextEmailRaw.trim();
    setUsername(cleaned);
    setEmail(trimmedEmail);
    setIsSignedIn(true);
    persistProfile(cleaned, trimmedEmail, true, wallpaper);
  };

  const handleSelectWallpaper = (nextWallpaper: string) => {
    const validId = WALLPAPERS.some((w) => w.id === nextWallpaper)
      ? nextWallpaper
      : DEFAULT_WALLPAPER_ID;
    setWallpaper(validId);
    persistProfile(username, email, isSignedIn, validId);
  };

  const handleResetProfile = () => {
    setUsername(DEFAULT_USERNAME);
    setEmail("");
    setIsSignedIn(false);
    setWallpaper(DEFAULT_WALLPAPER_ID);
    persistProfile(DEFAULT_USERNAME, "", false, DEFAULT_WALLPAPER_ID);
  };

  const handleUpdatePlatform = (id: string, next: ConnectedPlatformState) => {
    setConnectedPlatforms((prev) => {
      const updated: ConnectedPlatformsMap = {
        ...prev,
        [id]: {
          enabled: Boolean(next.enabled),
          handle: typeof next.handle === "string" ? next.handle : "",
        },
      };
      writeStorageJson(STORAGE_KEYS.connected, updated);
      return updated;
    });
  };

  const handleUpdatePetSettings = (next: PetSettingsState) => {
    setPetSettings(next);
    savePetSettings(next);
  };

  const selectedWallpaper = WALLPAPERS.find((w) => w.id === wallpaper) ?? WALLPAPERS[0];
  const bgClass =
    wallpaper === "adapt-eclipse"
      ? "fixed inset-0 -z-10 bg-gradient-to-b from-amber-950/70 via-slate-950 to-black"
      : wallpaper === "shadow-king"
      ? "fixed inset-0 -z-10 bg-gradient-to-b from-indigo-950 via-slate-950 to-black"
      : wallpaper === "ios-aurora"
      ? "fixed inset-0 -z-10 bg-gradient-to-b from-fuchsia-950/40 via-slate-950 to-black"
      : "fixed inset-0 -z-10 bg-gradient-to-b from-slate-950 via-zinc-950 to-black";

  return (
    <div className="min-h-screen relative text-white overflow-x-hidden" data-wallpaper={wallpaper}>
      <div className={bgClass} />
      {selectedWallpaper.imageSrc && (
        <div className="fixed inset-0 -z-10">
          <img
            src={selectedWallpaper.imageSrc}
            alt=""
            className="w-full h-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/35 to-black/70" />
        </div>
      )}

      <main className="max-w-md mx-auto min-h-screen px-4 pt-3 pb-24">
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Open menu"
            className="ios-glass-btn w-10 h-10 rounded-2xl flex items-center justify-center text-white/90"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="text-center">
            <div className="text-sm font-extrabold tracking-wide text-white flex items-center gap-1.5 justify-center">
              <Sparkles className="w-4 h-4 text-cyan-300" />
              VeloFrame
            </div>
            <div className="text-[10px] text-white/50">Daily portrait studio</div>
          </div>
          <button
            type="button"
            onClick={() => setPetsModalOpen(true)}
            aria-label="Open pets"
            className="ios-glass-btn w-10 h-10 rounded-2xl flex items-center justify-center text-cyan-200"
          >
            <PawPrint className="w-5 h-5" />
          </button>
        </div>

        {menuOpen && (
          <div className="ios-glass rounded-[24px] p-3 mb-4 space-y-1.5">
            <button
              type="button"
              onClick={() => { setActiveTab("profile"); setMenuOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/10 text-left"
            >
              <User className="w-4 h-4 text-cyan-300" />
              <div>
                <div className="text-sm font-semibold text-white">Profile & Settings</div>
                <div className="text-[10px] text-white/50">Name, email, account</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => { setPetsModalOpen(true); setMenuOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/10 text-left"
            >
              <PawPrint className="w-4 h-4 text-purple-300" />
              <div>
                <div className="text-sm font-semibold text-white">Pets</div>
                <div className="text-[10px] text-white/50">Choose buddy, store, behaviour</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab("profile"); setMenuOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/10 text-left"
            >
              <Palette className="w-4 h-4 text-amber-300" />
              <div>
                <div className="text-sm font-semibold text-white">Wallpaper</div>
                <div className="text-[10px] text-white/50">Change app background</div>
              </div>
            </button>
          </div>
        )}

        {activeTab === "studio" && (
          <StudioTab
            username={username}
            selectedFrameId={selectedFrameId}
            onSelectFrameId={setSelectedFrameId}
            connectedPlatforms={connectedPlatforms}
            exportedClip={exportedClip}
            onExportedClip={setExportedClip}
            onOpenConnectTab={() => setActiveTab("connect")}
          />
        )}

        {activeTab === "explore" && (
          <ExploreTab
            onSelectFrameAndOpenStudio={(frameId: string) => {
              setSelectedFrameId(frameId);
              setActiveTab("studio");
            }}
          />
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
          <div className="space-y-4">
            <ProfileTab
              username={username}
              email={email}
              isSignedIn={isSignedIn}
              wallpaper={wallpaper}
              onSaveProfile={handleSaveProfile}
              onSelectWallpaper={handleSelectWallpaper}
              onResetProfile={handleResetProfile}
            />

            <div className="ios-glass rounded-[28px] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-white">Floating Pets &amp; Store</div>
                <div className="text-[11px] text-white/60">
                  Pick a buddy, open Pet Store, or adjust speed &amp; sleep settings
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPetsModalOpen(true)}
                className="ios-glass-btn px-3.5 py-2 rounded-xl text-xs font-extrabold text-cyan-200 shrink-0"
              >
                Open Pets
              </button>
            </div>
          </div>
        )}

        <FloatingPet
          settings={petSettings}
          onOpenSettings={() => setPetsModalOpen(true)}
        />

        <PetsModal
          open={petsModalOpen}
          onClose={() => setPetsModalOpen(false)}
          settings={petSettings}
          onChangeSettings={handleUpdatePetSettings}
          wallpaper={wallpaper}
          onSelectWallpaper={(id) => handleSelectWallpaper(id)}
        />

        <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 ios-glass rounded-full px-3 py-2 flex gap-2">
          {(["studio", "explore", "connect", "profile"] as TabId[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize ${
                activeTab === tab ? "bg-white/20 text-cyan-200" : "text-white/75"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </main>
    </div>
  );
}
