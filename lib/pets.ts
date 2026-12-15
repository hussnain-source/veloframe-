export type TrickFrequency = "off" | "rare" | "normal" | "often";
export type SleepAfterOption = "30s" | "50s" | "2m" | "5m" | "never";
export type SmoothnessPreset = "saver" | "balanced" | "lively" | "always_on";
export type StillAfterOption = "2s" | "5s" | "10s" | "15s" | "30s" | "1m" | "never";
export type FloatingFps = 15 | 20 | 30 | 60;
export type MovingFps = 30 | 60 | "screen";
export type AgentWorkMode = "full" | "calm" | "still";

export interface PetDefinition {
  id: string;
  name: string;
  subtitle: string;
  emoji: string;
  accent: string;
  sizeMb?: string;
  isStorePet?: boolean;
  phrases: string[];
  signatureMoveLabel: string;
}

export interface PetSettingsState {
  enabled: boolean;
  activePetId: string;
  installedStoreIds: string[];
  size: number; // 0.5 to 2.0
  opacity: number; // 20 to 100
  tricksFrequency: TrickFrequency;
  wanderAround: boolean;
  fallsAsleepAfter: SleepAfterOption;
  speechBubbles: boolean;
  bubbleTime: number; // 0.5 to 2.0
  reactToActions: boolean;
  effectsEnabled: boolean;
  vibrateOnTouch: boolean;
  smoothnessPreset: SmoothnessPreset;
  goesStillAfter: StillAfterOption;
  floatingFps: FloatingFps;
  movingFps: MovingFps;
  agentWorkMode: AgentWorkMode;
}

export const PET_STORAGE_KEY = "veloframe_pets_state_v1";

export const BUILTIN_PETS: PetDefinition[] = [
  {
    id: "gemmy",
    name: "Gemmy",
    subtitle: "Gem buddy",
    emoji: "🟣",
    accent: "#a855f7",
    phrases: ["Sparkle time!", "I'm Gemmy!", "Shiny vibes ✨"],
    signatureMoveLabel: "Crystal Spin",
  },
  {
    id: "kitsu",
    name: "Kitsu",
    subtitle: "Nine-tailed fox",
    emoji: "🦊",
    accent: "#fb923c",
    phrases: ["Nine tails ready!", "Kitsu on patrol!", "Foxfire glow 🔥"],
    signatureMoveLabel: "Tail Flare",
  },
  {
    id: "frost",
    name: "Frost",
    subtitle: "Polar bear cub",
    emoji: "🐻‍❄️",
    accent: "#93c5fd",
    phrases: ["Brrr-illiant!", "Frost here!", "Chill mode on ❄️"],
    signatureMoveLabel: "Snow Hop",
  },
  {
    id: "beep",
    name: "Beep",
    subtitle: "Little robot",
    emoji: "🤖",
    accent: "#38bdf8",
    phrases: ["Beep boop!", "Systems nominal!", "Scanning frame..."],
    signatureMoveLabel: "Radar Pulse",
  },
  {
    id: "mochi",
    name: "Mochi",
    subtitle: "Round cat",
    emoji: "🐱",
    accent: "#f472b6",
    phrases: ["Mew! Extra round!", "Nap or play?", "Purr-fect loop 🐾"],
    signatureMoveLabel: "Pounce Bounce",
  },
  {
    id: "cinder",
    name: "Cinder",
    subtitle: "Baby dragon",
    emoji: "🐉",
    accent: "#f97316",
    phrases: ["Tiny ember!", "Roar? Maybe later.", "Warm & ready 🔥"],
    signatureMoveLabel: "Ember Twist",
  },
  {
    id: "mist",
    name: "Mist",
    subtitle: "Little ghost",
    emoji: "👻",
    accent: "#e2e8f0",
    phrases: ["I'm Mist!", "Woah! 😮", "Careful with me!"],
    signatureMoveLabel: "Float & Glow",
  },
  {
    id: "lotl",
    name: "Lotl",
    subtitle: "Axolotl",
    emoji: "🩷",
    accent: "#fda4af",
    phrases: ["Bloop! Happy Lotl!", "Gill wiggle!", "Good vibes only ✨"],
    signatureMoveLabel: "Gill Wave",
  },
];

export const STORE_PETS: PetDefinition[] = [
  {
    id: "capy",
    name: "Capy",
    subtitle: "AntiGem · 1.6 MB",
    emoji: "🦫",
    accent: "#d97706",
    sizeMb: "1.6 MB",
    isStorePet: true,
    phrases: ["Totally unbothered.", "Capy chill activated.", "Pull up."],
    signatureMoveLabel: "Zen Float",
  },
  {
    id: "hoot",
    name: "Hoot",
    subtitle: "AntiGem · 1.9 MB",
    emoji: "🦉",
    accent: "#eab308",
    sizeMb: "1.9 MB",
    isStorePet: true,
    phrases: ["Hoot hoot!", "Wide awake!", "Watching the frames."],
    signatureMoveLabel: "Owl Tilt",
  },
  {
    id: "inky",
    name: "Inky",
    subtitle: "AntiGem · 2.2 MB",
    emoji: "🐙",
    accent: "#c084fc",
    sizeMb: "2.2 MB",
    isStorePet: true,
    phrases: ["Ink splash!", "Eight arms, zero stress.", "Wiggle mode!"],
    signatureMoveLabel: "Tentacle Swirl",
  },
  {
    id: "nibble",
    name: "Nibble",
    subtitle: "AntiGem · 1.7 MB",
    emoji: "🐹",
    accent: "#fbbf24",
    sizeMb: "1.7 MB",
    isStorePet: true,
    phrases: ["Nibble nibble!", "Cheeks full!", "Quick dash!"],
    signatureMoveLabel: "Cheek Hop",
  },
  {
    id: "pip",
    name: "Pip",
    subtitle: "AntiGem · 1.4 MB",
    emoji: "🐧",
    accent: "#60a5fa",
    sizeMb: "1.4 MB",
    isStorePet: true,
    phrases: ["Pip! Waddle time!", "Cool & crisp.", "Slide along!"],
    signatureMoveLabel: "Waddle Spin",
  },
  {
    id: "sprout",
    name: "Sprout",
    subtitle: "AntiGem · 1.5 MB",
    emoji: "🌱",
    accent: "#4ade80",
    sizeMb: "1.5 MB",
    isStorePet: true,
    phrases: ["Growing fast!", "Fresh leaf energy!", "Sunlit loop."],
    signatureMoveLabel: "Leaf Sway",
  },
];

export const DEFAULT_PET_SETTINGS: PetSettingsState = {
  enabled: true,
  activePetId: "mist",
  installedStoreIds: [],
  size: 1.0,
  opacity: 80,
  tricksFrequency: "normal",
  wanderAround: true,
  fallsAsleepAfter: "50s",
  speechBubbles: true,
  bubbleTime: 1.0,
  reactToActions: true,
  effectsEnabled: true,
  vibrateOnTouch: true,
  smoothnessPreset: "balanced",
  goesStillAfter: "5s",
  floatingFps: 30,
  movingFps: "screen",
  agentWorkMode: "calm",
};

export function loadPetSettings(): PetSettingsState {
  if (typeof window === "undefined") return DEFAULT_PET_SETTINGS;
  try {
    const raw = window.localStorage.getItem(PET_STORAGE_KEY);
    if (!raw) return DEFAULT_PET_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PetSettingsState>;
    return {
      ...DEFAULT_PET_SETTINGS,
      ...parsed,
      installedStoreIds: Array.isArray(parsed.installedStoreIds)
        ? parsed.installedStoreIds
        : DEFAULT_PET_SETTINGS.installedStoreIds,
    };
  } catch {
    return DEFAULT_PET_SETTINGS;
  }
}

export function savePetSettings(state: PetSettingsState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PET_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
    }
