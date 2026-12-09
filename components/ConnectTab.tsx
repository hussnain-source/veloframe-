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

export default function ConnectTab({
  username,
  connectedPlatforms,
  onUpdatePlatform,
  exportedClip,
  onGoToStudio,
}: {
  username: string;
  connectedPlatforms: ConnectedPlatformsMap;
  onUpdatePlatform: (id: string, next: ConnectedPlatformState) => void;
  exportedClip: ExportedClip | null;
  onGoToStudio: () => void;
}) {
  const [shareNote, setShareNote] = useState<string | null>(null);

  const activeCount = PLATFORMS.filter((p) => connectedPlatforms[p.id]?.enabled).length;

  const handleToggle = (id: string) => {
    const current = connectedPlatforms[id] ?? { enabled: false, handle: "" };
    onUpdatePlatform(id, { ...current, enabled: !current.enabled });
  };

  const handleHandleChange = (id: string, handle: string) => {
    const current = connectedPlatforms[id] ?? { enabled: false, handle: "" };
    onUpdatePlatform(id, { ...current, handle });
  };

  const handleShareClip = async () => {
    if (!exportedClip) return;
    setShareNote(null);
    const result = await shareClipWithWebShare(exportedClip, username);
    if (result === "shared") {
      setShareNote("3.5s loop shared via your device Share Sheet.");
    } else if (result === "unsupported") {
      setShareNote("Direct file sharing isn't supported here — download the video and upload it in your app.");
    } else if (result === "failed") {
      setShareNote("Could not open Share Sheet. Use Download instead.");
    }
  };

  const handleDownloadClip = () => {
    if (!exportedClip) return;
    const link = document.createElement("a");
    link.href = exportedClip.url;
    link.download = exportedClip.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      <div className="ios-glass rounded-[28px] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-cyan-300" />
            <h2 className="text-sm font-bold text-white">Connected Channels</h2>
          </div>
          <span className="ios-glass-btn px-2.5 py-0.5 rounded-full text-[10px] font-bold text-cyan-200">
            {activeCount} Active
          </span>
        </div>

        <p className="text-xs text-white/65">
          Save your handles for @{username} and push your exported 3.5-second loop to your channels via your device Share Sheet.
        </p>

        {exportedClip ? (
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3 flex items-center gap-3">
            <video
              src={exportedClip.url}
              autoPlay
              loop
              muted
              playsInline
              className="w-12 h-12 rounded-xl object-cover border border-white/20 shrink-0 bg-black"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">3.5s Loop Ready</div>
              <div className="text-[10px] text-white/60 truncate">{exportedClip.filename}</div>
            </div>
            <button
              type="button"
              onClick={handleShareClip}
              className="ios-glass-btn px-3 py-2 rounded-xl text-[11px] font-extrabold text-cyan-200 flex items-center gap-1 shrink-0"
            >
              <Send className="w-3.5 h-3.5" /> Share
            </button>
            <button
              type="button"
              onClick={handleDownloadClip}
              aria-label="Download 3.5s clip"
              className="ios-glass-btn p-2 rounded-xl text-white shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-white/70">
              <Film className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>Generate a 3.5s video in Studio first to share it across apps.</span>
            </div>
            <button
              type="button"
              onClick={onGoToStudio}
              className="ios-glass-btn px-3 py-1.5 rounded-xl text-[11px] font-bold text-cyan-200 shrink-0"
            >
              Open Studio
            </button>
          </div>
        )}

        {shareNote && (
          <div className="rounded-2xl bg-cyan-500/15 border border-cyan-400/30 px-3 py-2 text-[11px] text-cyan-100">
            {shareNote}
          </div>
        )}

        <div className="rounded-2xl bg-black/30 border border-white/10 px-3 py-2 flex items-start gap-2 text-[11px] text-white/60">
          <Info className="w-3.5 h-3.5 text-cyan-300 shrink-0 mt-0.5" />
          <span>
            Social platforms do not let browser apps auto-replace profile avatars via API. Connect your handles here, then tap <b>Share</b> or open any destination to post your 3.5s loop.
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {PLATFORMS.map((item) => {
          const entry = connectedPlatforms[item.id] ?? { enabled: false, handle: "" };
          const isLinked = entry.enabled;
          const profileUrl = item.buildUrl(entry.handle);

          return (
            <div key={item.id} className="ios-glass rounded-[24px] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className={`text-sm font-bold truncate ${item.accent}`}>{item.name}</div>
                  <div className="text-[11px] text-white/65 truncate">{item.subtitle}</div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isLinked && profileUrl && (
                    <a
                      href={profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ios-glass-btn px-2.5 py-2 rounded-2xl text-[11px] font-bold text-white/85 flex items-center gap-1"
                    >
                      Open <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {item.authPath ? (
                    isLinked ? (
                      <a
                        href={item.disconnectPath}
                        className="ios-glass-btn px-3 py-2 rounded-2xl text-[11px] font-bold text-white/70 flex items-center gap-1"
                      >
                        Disconnect
                      </a>
                    ) : (
                      <a
                        href={item.authPath}
                        className="ios-glass-btn px-3.5 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 ring-1 ring-sky-400 text-sky-200 bg-sky-500/15"
                      >
                        <Link2 className="w-3.5 h-3.5" /> Connect with {item.name}
                      </a>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id)}
                      className={`ios-glass-btn px-3.5 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 ${
                        isLinked
                          ? "ring-1 ring-emerald-400 text-emerald-300 bg-emerald-500/15"
                          : "text-white"
                      }`}
                    >
                      {isLinked ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Connected
                        </>
                      ) : (
                        "Connect"
                      )}
                    </button>
                  )}
                </div>
              </div>

              <input
                type="text"
                value={entry.handle}
                onChange={(e) => handleHandleChange(item.id, e.target.value)}
                placeholder={item.placeholder}
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-cyan-400"
              />

              {item.authPath && !isLinked && (
                <p className="text-[10px] text-white/45">
                  You&apos;ll be redirected to {item.name} to authorize VeloFrame, then brought straight back.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
