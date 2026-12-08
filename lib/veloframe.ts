import type React from "react";

export type FrameTier = "LIVE" | "PRO" | "HOT" | "VIP";

export interface FrameItem {
  id: string;
  name: string;
  title: string;
  handle: string;
  note: string;
  tag: FrameTier;
  badge: FrameTier;
  ring: string;
  color: string;
  video: string;
}

export interface WallpaperItem {
  id: string;
  label: string;
  src: string;
}

export interface PlatformDefinition {
  id: string;
  name: string;
  subtitle: string;
  accent: string;
}

export interface ConnectedPlatformState {
  enabled: boolean;
  handle: string;
}

export type ConnectedPlatformsMap = Record<string, ConnectedPlatformState>;

export interface ExportedClip {
  url: string;
  blob: Blob;
  filename: string;
  mimeType: string;
}

export const DEFAULT_USERNAME = "HUXNAIN_BRAND";
export const DEFAULT_WALLPAPER_ID = "adapt-eclipse";
export const LOOP_DURATION_MS = 3500;

export const STORAGE_KEYS = {
  privacyAccepted: "veloframe_privacy_accepted_v1",
  profile: "veloframe_profile_state_v1",
  connected: "veloframe_connected_platforms_v1",
} as const;

export const RING_MASK_STYLE: React.CSSProperties = {
  WebkitMaskImage: "radial-gradient(circle, transparent 61%, black 63%)",
  maskImage: "radial-gradient(circle, transparent 61%, black 63%)",
};

export const FRAMES: FrameItem[] = [
  {
    id: "cyber",
    name: "Cyber Neon",
    title: "Cyber Neon",
    handle: "@CYBER_RING",
    note: "Clean outer glow ring for live avatars",
    tag: "LIVE",
    badge: "LIVE",
    ring: "border-cyan-400 shadow-[0_0_25px_#22d3ee]",
    color: "#22d3ee",
    video: "/frames/cyber.webm",
  },
  {
    id: "mythic",
    name: "Conqueror Gold",
    title: "Conqueror Gold",
    handle: "@GOLD_CROWN",
    note: "Warm gold border with center cutout clear",
    tag: "PRO",
    badge: "PRO",
    ring: "border-amber-400 shadow-[0_0_25px_#fbbf24]",
    color: "#fbbf24",
    video: "/frames/mythic.webm",
  },
  {
    id: "inferno",
    name: "Hellfire Ring",
    title: "Hellfire Ring",
    handle: "@BLAZE_CORE",
    note: "High-contrast crimson motion ring",
    tag: "HOT",
    badge: "HOT",
    ring: "border-rose-500 shadow-[0_0_25px_#f43f5e]",
    color: "#f43f5e",
    video: "/frames/inferno.mp4",
  },
  {
    id: "void",
    name: "Phantom Purple",
    title: "Phantom Purple",
    handle: "@VOID_PULSE",
    note: "Deep violet ring framed around your photo",
    tag: "VIP",
    badge: "VIP",
    ring: "border-purple-400 shadow-[0_0_25px_#c084fc]",
    color: "#c084fc",
    video: "/frames/vip.mp4",
  },
];

export const WALLPAPERS: WallpaperItem[] = [
  { id: "adapt-eclipse", label: "ADAPT Eclipse", src: "/wallpapers/golden-eclipse.jpg" },
  { id: "black-hole", label: "Black Hole", src: "/wallpapers/event-horizon.jpg" },
  { id: "shadow-king", label: "Shadow King", src: "" },
  { id: "ios-aurora", label: "iOS Aurora", src: "" },
];

export const PLATFORMS: PlatformDefinition[] = [
  { id: "instagram", name: "Instagram", subtitle: "Live avatar & bio card", accent: "text-pink-300" },
  { id: "snapchat", name: "Snapchat", subtitle: "Quick profile loop", accent: "text-amber-300" },
  { id: "whatsapp", name: "WhatsApp", subtitle: "Profile photo & status", accent: "text-emerald-300" },
  { id: "facebook", name: "Facebook", subtitle: "Profile frame & link", accent: "text-sky-300" },
  { id: "discord", name: "Discord", subtitle: "Creator & studio handle", accent: "text-indigo-300" },
];

export function sanitizeUsername(raw: string): string {
  const cleaned = raw.trim().replace(/^@+/, "").replace(/\s+/g, "_");
  return cleaned || DEFAULT_USERNAME;
}

export function readStorageJson<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeStorageJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function normalizeConnectedPlatforms(input: unknown): ConnectedPlatformsMap {
  const result: ConnectedPlatformsMap = {};
  if (!input || typeof input !== "object") return result;

  for (const platform of PLATFORMS) {
    const entry = (input as Record<string, unknown>)[platform.id];
    if (typeof entry === "boolean") {
      result[platform.id] = { enabled: entry, handle: "" };
    } else if (entry && typeof entry === "object") {
      const obj = entry as { enabled?: unknown; handle?: unknown };
      result[platform.id] = {
        enabled: Boolean(obj.enabled),
        handle: typeof obj.handle === "string" ? obj.handle : "",
      };
    }
  }
  return result;
}

export function pickSupportedVideoMimeType(): string {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return "video/webm";
  }
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return "video/webm";
}

export function extensionForMimeType(mimeType: string): string {
  if (mimeType.includes("mp4")) return "mp4";
  return "webm";
}

export async function shareClipWithWebShare(clip: ExportedClip, username: string): Promise<boolean> {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return false;
  }
  try {
    const file = new File([clip.blob], clip.filename, { type: clip.mimeType });
    const shareData: ShareData = {
      title: `VeloFrame — @${username}`,
      text: `Check out my Pop 3D avatar loop on VeloFrame (@${username})`,
      files: [file],
    };
    if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
      await navigator.share(shareData);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
