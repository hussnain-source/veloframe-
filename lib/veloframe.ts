import type { CSSProperties } from "react";

export type FrameTier = "LIVE" | "PRO" | "HOT" | "VIP";

export type FrameOption = {
  id: string;
  name: string;
  badge: FrameTier;
  handle: string;
  ring: string;
  color: string;
  video: string;
  note: string;
};

export type WallpaperOption = {
  id: string;
  label: string;
  subtitle: string;
  imageSrc: string | null;
  videoSrc: string | null;
};

export type PlatformConfig = {
  id: string;
  name: string;
  subtitle: string;
  accent: string;
  placeholder: string;
  buildUrl: (handle: string) => string | null;
  authPath?: string;
  disconnectPath?: string;
};

export type ConnectedPlatformState = {
  enabled: boolean;
  handle: string;
};

export type ConnectedPlatformsMap = Record<string, ConnectedPlatformState>;

export type ExportedClip = {
  url: string;
  blob: Blob;
  mimeType: string;
  filename: string;
  durationSec?: number;
};

export type ProfileState = {
  handle: string;
  email: string;
  isSignedIn: boolean;
  wallpaper: string;
};

export const DEFAULT_USERNAME = "HUXNAIN_BRAND";
export const DEFAULT_WALLPAPER_ID = "golden-eclipse";
export const LOOP_DURATION_MS = 3500;

export const STORAGE_KEYS = {
  privacyAccepted: "veloframe_hide_privacy",
  profile: "veloframe_profile_state_v1",
  connected: "veloframe_connected_platforms_v1",
  connectPromptSeen: "veloframe_connect_prompt_seen_v1",
} as const;

export const FRAMES: FrameOption[] = [
  {
    id: "cyber",
    name: "Cyber Neon",
    badge: "LIVE",
    handle: "@CYBER_RING",
    ring: "border-cyan-400 shadow-[0_0_25px_#22d3ee]",
    color: "#22d3ee",
    video: "/frames/cyber.webm",
    note: "Clean outer glow ring for live avatars",
  },
  {
    id: "mythic",
    name: "Conqueror Gold",
    badge: "PRO",
    handle: "@GOLD_CROWN",
    ring: "border-amber-400 shadow-[0_0_25px_#fbbf24]",
    color: "#fbbf24",
    video: "/frames/mythic.webm",
    note: "Warm gold border with center cutout clear",
  },
  {
    id: "inferno",
    name: "Hellfire Ring",
    badge: "HOT",
    handle: "@BLAZE_CORE",
    ring: "border-rose-500 shadow-[0_0_25px_#f43f5e]",
    color: "#f43f5e",
    video: "/frames/inferno.mp4",
    note: "High-contrast crimson motion ring",
  },
  {
    id: "void",
    name: "Phantom Purple",
    badge: "VIP",
    handle: "@VOID_PULSE",
    ring: "border-purple-400 shadow-[0_0_25px_#c084fc]",
    color: "#c084fc",
    video: "/frames/vip.mp4",
    note: "Deep violet ring framed around your photo",
  },
];

export const WALLPAPERS: WallpaperOption[] = [
  {
    id: "golden-eclipse",
    label: "Golden Eclipse",
    subtitle: "Custom Backdrop",
    imageSrc: "/wallpapers/golden-eclipse.jpg",
    videoSrc: null,
  },
  {
    id: "event-horizon",
    label: "Event Horizon",
    subtitle: "Custom Backdrop",
    imageSrc: "/wallpapers/event-horizon.jpg",
    videoSrc: null,
  },
  {
    id: "adapt-eclipse",
    label: "ADAPT Eclipse",
    subtitle: "Ambient Glow",
    imageSrc: null,
    videoSrc: null,
  },
  {
    id: "shadow-king",
    label: "Shadow King",
    subtitle: "Ambient Glow",
    imageSrc: null,
    videoSrc: null,
  },
  {
    id: "ios-aurora",
    label: "iOS Aurora",
    subtitle: "Ambient Glow",
    imageSrc: null,
    videoSrc: null,
  },
];

export const PLATFORMS: PlatformConfig[] = [
  {
    id: "tumblr",
    name: "Tumblr",
    subtitle: "One-tap login & profile link",
    accent: "text-sky-300",
    placeholder: "your Tumblr handle",
    authPath: "/api/auth/tumblr",
    disconnectPath: "/api/auth/tumblr/disconnect",
    buildUrl: (h) => {
      const clean = h.trim().replace(/^@+/, "");
      return clean ? `https://www.tumblr.com/${encodeURIComponent(clean)}` : null;
    },
  },
  {
    id: "instagram",
    name: "Instagram",
    subtitle: "Reels, Stories & bio link",
    accent: "text-pink-300",
    placeholder: "@username",
    buildUrl: (h) => {
      const clean = h.trim().replace(/^@+/, "");
      return clean ? `https://instagram.com/${encodeURIComponent(clean)}` : null;
    },
  },
  {
    id: "snapchat",
    name: "Snapchat",
    subtitle: "Spotlight & profile loop",
    accent: "text-amber-300",
    placeholder: "snap username",
    buildUrl: (h) => {
      const clean = h.trim().replace(/^@+/, "");
      return clean ? `https://snapchat.com/add/${encodeURIComponent(clean)}` : null;
    },
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    subtitle: "Status video & channel",
    accent: "text-emerald-300",
    placeholder: "+1234567890 or wa.me link",
    buildUrl: (h) => {
      const clean = h.trim();
      if (!clean) return null;
      if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
      const digits = clean.replace(/[^\d]/g, "");
      return digits ? `https://wa.me/${digits}` : null;
    },
  },
  {
    id: "facebook",
    name: "Facebook",
    subtitle: "Profile reel & bio card",
    accent: "text-sky-300",
    placeholder: "username or profile URL",
    buildUrl: (h) => {
      const clean = h.trim();
      if (!clean) return null;
      if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
      return `https://facebook.com/${encodeURIComponent(clean.replace(/^@+/, ""))}`;
    },
  },
  {
    id: "discord",
    name: "Discord",
    subtitle: "Creator tag or server invite",
    accent: "text-indigo-300",
    placeholder: "discord.gg/invite or @handle",
    buildUrl: (h) => {
      const clean = h.trim();
      if (!clean) return null;
      if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
      if (clean.includes("discord.gg/")) return `https://${clean}`;
      return null;
    },
  },
];

export const RING_MASK_STYLE: CSSProperties = {
  WebkitMaskImage: "radial-gradient(circle, transparent 61%, black 63%)",
  maskImage: "radial-gradient(circle, transparent 61%, black 63%)",
};

export function sanitizeUsername(raw: string): string {
  const cleaned = raw.trim().replace(/^@+/, "").replace(/\s+/g, "_");
  return cleaned || DEFAULT_USERNAME;
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readStorageJson<T = Record<string, unknown>>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return (isPlainObject(parsed) ? parsed : null) as T | null;
  } catch {
    return null;
  }
}

export function writeStorageJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors on restricted browsers
  }
}

export function normalizeConnectedPlatforms(raw: unknown): ConnectedPlatformsMap {
  const result: ConnectedPlatformsMap = {};
  if (!raw || typeof raw !== "object") return result;

  for (const platform of PLATFORMS) {
    const entry = (raw as Record<string, unknown>)[platform.id];
    if (typeof entry === "boolean") {
      // Migrate legacy v1 boolean shape cleanly
      result[platform.id] = { enabled: entry, handle: "" };
    } else if (isPlainObject(entry)) {
      result[platform.id] = {
        enabled: Boolean(entry.enabled),
        handle: typeof entry.handle === "string" ? entry.handle : "",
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
    "video/mp4;codecs=avc1",
    "video/mp4",
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return "video/webm";
}

export function extensionForMimeType(mimeType: string): string {
  return mimeType.includes("mp4") ? "mp4" : "webm";
}

export async function shareClipWithWebShare(
  clip: ExportedClip,
  username: string
): Promise<"shared" | "unsupported" | "aborted" | "failed"> {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return "unsupported";
  }

  try {
    const file = new File([clip.blob], clip.filename, { type: clip.mimeType });
    const shareData: ShareData = {
      title: `@${username} — VeloFrame 3.5s Loop`,
      text: `Check out my 3.5-second animated VeloFrame avatar (@${username})`,
      files: [file],
    };

    if (typeof navigator.canShare === "function" && !navigator.canShare({ files: [file] })) {
      return "unsupported";
    }

    await navigator.share(shareData);
    return "shared";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return "aborted";
    }
    return "failed";
  }
}
