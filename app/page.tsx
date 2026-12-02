"use client";

import React, { useState } from "react";
import StudioTab from "../components/StudioTab";
import ExploreTab from "../components/ExploreTab";
import ConnectTab from "../components/ConnectTab";
import ProfileTab from "../components/ProfileTab";

type TabId = "studio" | "explore" | "connect" | "profile";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("studio");
  const [username, setUsername] = useState("HUXNAIN_BRAND");
  const [wallpaper, setWallpaper] = useState("black-hole");

  return (
    <main className="min-h-screen px-4 pt-4 pb-24" data-wallpaper={wallpaper}>
      {activeTab === "studio" && <StudioTab username={username} />}

      {activeTab === "explore" && (
        <ExploreTab onSelectFrameAndOpenStudio={() => setActiveTab("studio")} />
      )}

      {activeTab === "connect" && <ConnectTab username={username} />}

      {activeTab === "profile" && (
        <ProfileTab
          username={username}
          onUsernameChange={setUsername}
          wallpaper={wallpaper}
          onWallpaperChange={setWallpaper}
        />
      )}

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
  );
}
