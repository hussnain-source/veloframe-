"use client";

import React, { useState } from "react";
import { X, ShoppingBag, Sparkles, RotateCcw } from "lucide-react";
import {
  BUILTIN_PETS,
  STORE_PETS,
  DEFAULT_PET_SETTINGS,
  PetSettingsState,
  TrickFrequency,
  SleepAfterOption,
  SmoothnessPreset,
  StillAfterOption,
  FloatingFps,
  MovingFps,
  AgentWorkMode,
} from "../lib/pets";
import { WALLPAPERS } from "../lib/veloframe";

type PetsModalProps = {
  open: boolean;
  onClose: () => void;
  settings: PetSettingsState;
  onChangeSettings: (next: PetSettingsState) => void;
  wallpaper: string;
  onSelectWallpaper: (id: string) => void;
};

export default function PetsModal({
  open,
  onClose,
  settings,
  onChangeSettings,
  wallpaper,
  onSelectWallpaper,
}: PetsModalProps) {
  const [storeOpen, setStoreOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  if (!open) return null;

  const setField = <K extends keyof PetSettingsState>(key: K, val: PetSettingsState[K]) => {
    onChangeSettings({ ...settings, [key]: val });
  };

  const installedPets = STORE_PETS.filter((p) => settings.installedStoreIds.includes(p.id));
  const availablePets = [...BUILTIN_PETS, ...installedPets];

  const installPet = (id: string) => {
    const nextIds = settings.installedStoreIds.includes(id)
      ? settings.installedStoreIds
      : [...settings.installedStoreIds, id];
    onChangeSettings({
      ...settings,
      installedStoreIds: nextIds,
      activePetId: id,
      enabled: true,
    });
    setNote("Pet equipped and ready on screen.");
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md overflow-y-auto p-4 text-white">
      <div className="max-w-md mx-auto space-y-4 pb-12">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => (storeOpen ? setStoreOpen(false) : onClose())}
            className="p-2 rounded-full bg-white/10 text-white/80 hover:text-white"
            aria-label="Back or Close"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="text-center">
            <h2 className="text-base font-extrabold">{storeOpen ? "Pet Store" : "Pets"}</h2>
            <p className="text-[11px] text-white/60">
              {storeOpen ? "Get extra buddies for VeloFrame" : "Buddy, look, behaviour & frame rate"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setStoreOpen(false);
              onClose();
            }}
            className="text-sm font-bold text-cyan-300"
          >
            Done
          </button>
        </div>

        {note && (
          <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/30 px-3 py-2 text-xs text-cyan-200">
            {note}
          </div>
        )}

        {storeOpen ? (
          <div className="grid grid-cols-2 gap-3">
            {STORE_PETS.map((pet) => {
              const installed = settings.installedStoreIds.includes(pet.id);
              return (
                <div
                  key={pet.id}
                  className="rounded-2xl bg-white/5 border border-white/10 p-4 flex flex-col items-center text-center gap-2"
                >
                  <div className="text-3xl">{pet.emoji}</div>
                  <div className="text-sm font-bold">{pet.name}</div>
                  <div className="text-[11px] text-white/55">{pet.subtitle}</div>
                  <button
                    type="button"
                    onClick={() => installPet(pet.id)}
                    className={`w-full py-2 rounded-xl text-xs font-extrabold ${
                      installed
                        ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                        : "bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    {installed ? "Installed" : "Get"}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold">Show a floating pet</div>
                <div className="text-[11px] text-white/60">
                  Drag, tap to chat, double-tap for move, hold for settings.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => setField("enabled", e.target.checked)}
                className="w-5 h-5 accent-cyan-400"
              />
            </div>

            <button
              type="button"
              onClick={() => setStoreOpen(true)}
              className="w-full rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center justify-between text-left hover:bg-white/10"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-purple-300" />
                <div>
                  <div className="text-sm font-bold">Pet Store</div>
                  <div className="text-[11px] text-white/60">
                    {STORE_PETS.length} extra pets available
                  </div>
                </div>
              </div>
              <span className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-cyan-200">
                Open
              </span>
            </button>

            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-extrabold">Choose your buddy</h3>
              <span className="text-[11px] text-white/50">{availablePets.length} available</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {availablePets.map((pet) => {
                const active = settings.activePetId === pet.id;
                return (
                  <div
                    key={pet.id}
                    className={`rounded-2xl p-3.5 border flex flex-col items-center text-center gap-1.5 ${
                      active ? "bg-white/15 border-cyan-400" : "bg-white/5 border-white/10"
                    }`}
                  >
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
                      style={{ backgroundColor: `${pet.accent}22`, boxShadow: active ? `0 0 0 2px ${pet.accent}66` : "none" }}
                    >
                      {pet.emoji}
                    </div>
                    <div className="text-sm font-bold">{pet.name}</div>
                    <div className="text-[11px] text-white/55">{pet.subtitle}</div>
                    <div className="text-[10px] text-white/40">{pet.signatureMoveLabel}</div>
                    <button
                      type="button"
                      onClick={() => setField("activePetId", pet.id)}
                      className={`w-full mt-1 py-1.5 rounded-xl text-xs font-extrabold ${
                        active
                          ? "bg-cyan-400/25 text-cyan-200 border border-cyan-400/50"
                          : "bg-white/10 text-white/80"
                      }`}
                    >
                      {active ? "In use" : "Use"}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold">Wallpaper</div>
                  <div className="text-[11px] text-white/60">Change the app background behind your pet</div>
                </div>
                <span className="text-[10px] text-white/50">{WALLPAPERS.length} themes</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {WALLPAPERS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onSelectWallpaper(w.id)}
                    className={`rounded-xl border px-2.5 py-2 text-left flex items-center gap-2 ${
                      wallpaper === w.id
                        ? "border-cyan-400 bg-cyan-400/10 text-cyan-100"
                        : "border-white/10 bg-black/20 text-white/80 hover:bg-white/10"
                    }`}
                  >
                    {w.imageSrc ? (
                      <img src={w.imageSrc} alt={w.label} className="w-8 h-8 rounded-lg object-cover border border-white/20 shrink-0" />
                    ) : w.videoSrc ? (
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-800 to-black border border-white/20 flex items-center justify-center text-[8px] font-extrabold text-cyan-300 shrink-0">
                        LIVE
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500/50 via-purple-500/50 to-emerald-400/40 border border-white/20 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold truncate">{w.label}</div>
                      <div className="text-[9px] text-white/50 truncate">{w.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setNote("Custom pet packs load from your saved pets list.")}
                className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-left"
              >
                <div className="text-xs font-bold">Import a pack</div>
                <div className="text-[11px] text-white/55">Saved presets &amp; packs</div>
              </button>
              <button
                type="button"
                onClick={() => setNote("Double-tap your floating buddy to trigger its signature move.")}
                className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Make one with AI</span>
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                </div>
                <div className="text-[11px] text-white/55">Custom buddy idea</div>
              </button>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
              <h3 className="text-sm font-extrabold">Size &amp; look</h3>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Size</span>
                  <span className="text-cyan-200 font-bold">{settings.size.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  value={settings.size}
                  onChange={(e) => setField("size", parseFloat(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Opacity</span>
                  <span className="text-cyan-200 font-bold">{settings.opacity}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={settings.opacity}
                  onChange={(e) => setField("opacity", parseInt(e.target.value, 10))}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
              <h3 className="text-sm font-extrabold">Behaviour</h3>

              <div>
                <div className="text-xs text-white/75 mb-1.5">Tricks on its own</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["off", "rare", "normal", "often"] as TrickFrequency[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setField("tricksFrequency", opt)}
                      className={`py-1.5 rounded-xl text-xs font-bold capitalize border ${
                        settings.tricksFrequency === opt
                          ? "bg-white/20 border-cyan-400 text-white"
                          : "bg-white/5 border-white/10 text-white/65"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Wander around</span>
                <input
                  type="checkbox"
                  checked={settings.wanderAround}
                  onChange={(e) => setField("wanderAround", e.target.checked)}
                  className="w-4 h-4 accent-cyan-400"
                />
              </div>

              <div>
                <div className="text-xs text-white/75 mb-1.5">Falls asleep when left alone</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["30s", "50s", "2m", "5m", "never"] as SleepAfterOption[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setField("fallsAsleepAfter", opt)}
                      className={`py-1.5 rounded-xl text-xs font-bold border ${
                        settings.fallsAsleepAfter === opt
                          ? "bg-white/20 border-cyan-400 text-white"
                          : "bg-white/5 border-white/10 text-white/65"
                      }`}
                    >
                      {opt === "never" ? "Never" : opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Speech bubbles</span>
                <input
                  type="checkbox"
                  checked={settings.speechBubbles}
                  onChange={(e) => setField("speechBubbles", e.target.checked)}
                  className="w-4 h-4 accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Bubble time</span>
                  <span className="text-cyan-200 font-bold">{settings.bubbleTime.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  value={settings.bubbleTime}
                  onChange={(e) => setField("bubbleTime", parseFloat(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">React to app actions</span>
                <input
                  type="checkbox"
                  checked={settings.reactToActions}
                  onChange={(e) => setField("reactToActions", e.target.checked)}
                  className="w-4 h-4 accent-cyan-400"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Effects</span>
                <input
                  type="checkbox"
                  checked={settings.effectsEnabled}
                  onChange={(e) => setField("effectsEnabled", e.target.checked)}
                  className="w-4 h-4 accent-cyan-400"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Vibrate on touch</span>
                <input
                  type="checkbox"
                  checked={settings.vibrateOnTouch}
                  onChange={(e) => setField("vibrateOnTouch", e.target.checked)}
                  className="w-4 h-4 accent-cyan-400"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
              <h3 className="text-sm font-extrabold">Battery &amp; smoothness</h3>

              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: "saver", label: "Saver" },
                    { id: "balanced", label: "Balanced" },
                    { id: "lively", label: "Lively" },
                    { id: "always_on", label: "Always on" },
                  ] as { id: SmoothnessPreset; label: string }[]
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setField("smoothnessPreset", preset.id)}
                    className={`py-1.5 rounded-xl text-xs font-bold border ${
                      settings.smoothnessPreset === preset.id
                        ? "bg-white/20 border-cyan-400 text-white"
                        : "bg-white/5 border-white/10 text-white/65"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div>
                <div className="text-xs text-white/75 mb-1.5">Goes still after</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["2s", "5s", "10s", "15s", "30s", "1m", "never"] as StillAfterOption[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setField("goesStillAfter", s)}
                      className={`py-1.5 rounded-xl text-xs font-bold border ${
                        settings.goesStillAfter === s
                          ? "bg-white/20 border-cyan-400 text-white"
                          : "bg-white/5 border-white/10 text-white/65"
                      }`}
                    >
                      {s === "never" ? "Never" : s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs text-white/75 mb-1.5">Frame rate while floating</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {([15, 20, 30, 60] as FloatingFps[]).map((fps) => (
                    <button
                      key={fps}
                      type="button"
                      onClick={() => setField("floatingFps", fps)}
                      className={`py-1.5 rounded-xl text-xs font-bold border ${
                        settings.floatingFps === fps
                          ? "bg-white/20 border-cyan-400 text-white"
                          : "bg-white/5 border-white/10 text-white/65"
                      }`}
                    >
                      {fps} fps
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs text-white/75 mb-1.5">Frame rate while moving</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {([30, 60, "screen"] as MovingFps[]).map((m) => (
                    <button
                      key={String(m)}
                      type="button"
                      onClick={() => setField("movingFps", m)}
                      className={`py-1.5 rounded-xl text-xs font-bold border ${
                        settings.movingFps === m
                          ? "bg-white/20 border-cyan-400 text-white"
                          : "bg-white/5 border-white/10 text-white/65"
                      }`}
                    >
                      {m === "screen" ? "Screen" : `${m} fps`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs text-white/75 mb-1.5">Picture pets while active</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["full", "calm", "still"] as AgentWorkMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setField("agentWorkMode", mode)}
                      className={`py-1.5 rounded-xl text-xs font-bold capitalize border ${
                        settings.agentWorkMode === mode
                          ? "bg-white/20 border-cyan-400 text-white"
                          : "bg-white/5 border-white/10 text-white/65"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onChangeSettings(DEFAULT_PET_SETTINGS)}
                className="w-full py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white/80 flex items-center justify-center gap-1.5 hover:bg-white/15"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore defaults
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
    }
    
