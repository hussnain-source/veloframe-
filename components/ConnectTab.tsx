"use client";

import React, { useState } from "react";
import { Link2, Check, ExternalLink, Send, Download, Info, Film } from "lucide-react";
import {
  PLATFORMS,
  ConnectedPlatformsMap,
  ConnectedPlatformState,
  ExportedClip,
  shareClipWithWebShare,
} from "../lib/veloframe";

type ConnectTabProps = {
  username: string;
  connectedPlatforms: ConnectedPlatformsMap;
  onUpdatePlatform: (id: string, next: ConnectedPlatformState) => void;
  exportedClip: ExportedClip | null;
  onGoToStudio: () => void;
};

function getPlatformLaunchUrl(platformId: string, rawHandle: string): string {
  const cleanHandle = rawHandle.trim().replace(/^@+/, "");

  switch (platformId) {
    case "tumblr":
      return `https://www.tumblr.com/${encodeURIComponent(cleanHandle)}`;
    case "instagram":
      return `https://www.instagram.com/${encodeURIComponent(cleanHandle)}/`;
    case "facebook":
      return `https://www.facebook.com/${encodeURIComponent(cleanHandle)}`;
    case "discord":
      return "https://discord.com/app";
    default:
      return "https://www.google.com";
  }
}

export default function ConnectTab({
  username,
  connectedPlatforms,
  onUpdatePlatform,
  exportedClip,
  onGoToStudio,
}: ConnectTabProps) {
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [usernameWarningId, setUsernameWarningId] = useState<string | null>(null);

  const activeCount = PLATFORMS.filter((p) => connectedPlatforms[p.id]?.enabled).length;

  const handleConnectClick = (id: string) => {
    const current = connectedPlatforms[id] ?? { enabled: false, handle: "" };
    const nextEnabled = !current.enabled;

    if (nextEnabled) {
      const enteredHandle = current.handle.trim().replace(/^@+/, "");
      if (!enteredHandle) {
        setUsernameWarningId(id);
        return;
      }

      setUsernameWarningId(null);
      onUpdatePlatform(id, { ...current, enabled: true });

      if (typeof window !== "undefined") {
        const targetUrl = getPlatformLaunchUrl(id, enteredHandle);
        window.open(targetUrl, "_blank", "noopener,noreferrer");
      }
      return;
    }

    setUsernameWarningId(null);
    onUpdatePlatform(id, { ...current, enabled: false });
  };

  const handleOpenPlatform = (id: string) => {
    const current = connectedPlatforms[id] ?? { enabled: false, handle: "" };
    const enteredHandle = current.handle.trim().replace(/^@+/, "");
    if (!enteredHandle) {
      setUsernameWarningId(id);
      return;
    }
    if (typeof window !== "undefined") {
      const targetUrl = getPlatformLaunchUrl(id, enteredHandle);
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleHandleChange = (id: string, handle: string) => {
    const current = connectedPlatforms[id] ?? { enabled: false, handle: "" };
    if (usernameWarningId === id && handle.trim()) {
      setUsernameWarningId(null);
    }
    onUpdatePlatform(id, { ...current, handle });
  };

  const handleShareClip = async () => {
    if (!exportedClip) {
      onGoToStudio();
      return;
    }
    const ok = await shareClipWithWebShare(exportedClip, username);
    if (!ok) {
      setShareNote("Clip ready — use the download button or share from your gallery.");
      setTimeout(() => setShareNote(null), 3000);
    }
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-cyan-300" />
            <h2 className="text-sm font-bold text-white">Connect Platforms</h2>
          </div>
          <span className="ios-glass-btn px-2.5 py-0.5 rounded-full text-[11px] font-bold text-cyan-200">
            {activeCount} Connected
          </span>
        </div>
        <p className="text-xs text-white/65 mb-4">
          Enter your username and tap Connect to open the platform directly.
        </p>

        <div className="space-y-2.5">
          {PLATFORMS.map((platform) => {
            const state = connectedPlatforms[platform.id] ?? { enabled: false, handle: "" };
            const isConnected = Boolean(state.enabled);

            return (
              <div
                key={platform.id}
                className={`ios-glass-btn rounded-2xl p-3.5 transition-all ${
                  isConnected ? "ring-1 ring-emerald-400/50 bg-white/10" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className={`text-sm font-bold ${platform.accent}`}>{platform.name}</div>
                    <div className="text-[11px] text-white/60">{platform.subtitle}</div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isConnected && (
                      <button
                        type="button"
                        onClick={() => handleOpenPlatform(platform.id)}
                        aria-label={`Open ${platform.name}`}
                        className="ios-glass-btn p-2 rounded-xl text-white/80 hover:text-white"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleConnectClick(platform.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                        isConnected
                          ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                          : "bg-cyan-500/25 text-cyan-100 border border-cyan-400/40"
                      }`}
                    >
                      {isConnected ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Connected
                        </>
                      ) : (
                        <>
                          Connect <ExternalLink className="w-3 h-3" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-2.5">
                  <input
                    type="text"
                    value={state.handle}
                    onChange={(e) => handleHandleChange(platform.id, e.target.value)}
                    placeholder={`Enter ${platform.name} username`}
                    className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-1.5 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-cyan-400/50"
                  />
                  {usernameWarningId === platform.id && (
                    <p className="mt-1.5 text-[11px] font-medium text-amber-300">
                      Please add the username first.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="ios-glass rounded-[28px] p-5">
        <div className="flex items-center gap-2 mb-2">
          <Film className="w-4 h-4 text-purple-300" />
          <h3 className="text-sm font-bold text-white">Exported Portrait</h3>
        </div>

        {exportedClip ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleShareClip}
              className="flex-1 ios-glass-btn py-2.5 rounded-xl text-xs font-bold text-cyan-200 flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Share Portrait
            </button>
            <a
              href={exportedClip.url}
              download={exportedClip.filename}
              className="ios-glass-btn px-3.5 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Save
            </a>
          </div>
        ) : (
          <button
            type="button"
            onClick={onGoToStudio}
            className="w-full ios-glass-btn py-2.5 rounded-xl text-xs font-bold text-white/80"
          >
            Create a Daily Portrait in Studio First
          </button>
        )}

        {shareNote && (
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-200">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>{shareNote}</span>
          </div>
        )}
      </div>
    </div>
  );
}
