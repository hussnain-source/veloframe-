"use client";

import React, { useState } from "react";
import { X, Settings, ShoppingBag, Sparkles, RotateCcw, Plus } from "lucide-react";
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

type PetsModalProps = {
  open: boolean;
  onClose: () => void;
  settings: PetSettingsState;
  onChangeSettings: (next: PetSettingsState) => void;
};

export default function PetsModal({
  open,
  onClose,
  settings,
  onChangeSettings,
}: PetsModalProps) {
  const [storeOpen, setStoreOpen] = useState(false);
  const [storeTab, setStoreTab] = useState<"all" | "installed" | "updates">("all");
  const [customNotice, setCustomNotice] = useState<string | null>(null);

  if (!open) return null;

  const update = <K extends keyof PetSettingsState>(key: K, value: PetSettingsState[K]) => {
    onChangeSettings({ ...settings, [key]: value });
  };

  const installedStorePets = STORE_PETS.filter((p) => settings.installedStoreIds.includes(p.id));
  const selectablePets = [...BUILTIN_PETS, ...installedStorePets];

  const handleGetStorePet = (id: string) => {
    if (!settings.installedStoreIds.includes(id)) {
      onChangeSettings({
        ...settings,
        installedStoreIds: [...settings.installedStoreIds, id],
        activePetId: id,
        enabled: true,
      });
    } else {
      update("activePetId", id);
    }
  };

  const filteredStorePets =
    storeTab === "installed"
      ? STORE_PETS.filter((p) => settings.installedStoreIds.includes(p.id))
      : storeTab === "updates"
      ? []
      : STORE_PETS;

  if (storeOpen) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md overflow-y-auto p-4 text-white">
        <div className="max-w-md mx-auto space-y-4 pb-10">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStoreOpen(false)}
              className="text-sm font-bold text-white/80 hover:text-white"
            >
              ← Pets
            </button>
            <h2 className="text-base font-extrabold">Pet Store</h2>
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

          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-bold text-white">
              VeloFrame Pets
            </span>
            <button
              type="button"
              onClick={() => setCustomNotice("Custom pet sources can be added in your next update.")}
              className="rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs font-bold text-cyan-200 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add source
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "all", label: "All" },
                { id: "installed", label: `Installed (${settings.installedStoreIds.length})` },
                { id: "updates", label: "Updates (0)" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStoreTab(t.id)}
                className={`py-2 rounded-xl text-xs font-bold border ${
                  storeTab === t.id
                    ? "bg-white/20 border-cyan-300 text-white"
                    : "bg-white/5 border-white/10 text-white/65"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2">
            <div className="text-xs text-white/70">
              Pets published on GitHub. Get one to play with it; it stays on your device.
            </div>
            <div className="text-sm font-bold text-white">Make your own pet</div>
            <p className="text-xs text-white/60">
              Add new pet definitions in <code className="text-cyan-300">lib/pets.ts</code> to share your own companions.
            </p>
          </div>

          {customNotice && (
            <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/30 px-3 py-2 text-xs text-cyan-200">
              {customNotice}
            </div>
          )}

          {filteredStorePets.length === 0 ? (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-xs text-white/60">
              No pets here yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filteredStorePets.map((pet) => {
                const isInstalled = settings.installedStoreIds.includes(pet.id);
                return (
                  <div
                    key={pet.id}
                    className="rounded-2xl bg-white/5 border border-white/10 p-4 flex flex-col items-center text-center gap-2"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-black/40 flex items-center justify-center text-3xl">
                      {pet.emoji}
                    </div>
                    <div className="text-sm font-bold text-white">{pet.name}</div>
                    <div className="text-[11px] text-white/55">{pet.subtitle}</div>
                    <button
                      type="button"
                      onClick={() => handleGetStorePet(pet.id)}
                      className={`w-full mt-1 py-2 rounded-xl text-xs font-extrabold ${
                        isInstalled
                          ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/40"
                          : "bg-white/15 text-white hover:bg-white/25"
                      }`}
                    >
                      {isInstalled ? "Installed" : "Get"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }
<div>
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md overflow-y-auto p-4 text-white">
      <div className="max-w-md mx-auto space-y-4 pb-12">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 text-white/80 hover:text-white"
            aria-label="Close Pets"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="text-center">
            <h2 className="text-base font-extrabold">Pets</h2>
            <p className="text-[11px] text-white/60">Your floating buddy: pick one, its look &amp; behaviour</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-bold text-cyan-300"
          >
            Done
          </button>
        </div>

        <div className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center text-2xl">
              👻
            </div>
            <div>
              <div className="text-sm font-bold">Show a floating pet</div>
              <div className="text-[11px] text-white/60">
                Drag, fling, tap, double-tap or long-press. It reacts while you use the app.
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => update("enabled", e.target.checked)}
            className="w-5 h-5 accent-cyan-400"
          />
        </div>

        <div className="space-y-2.5">
          <div>
            <h3 className="text-sm font-extrabold">Choose your pet</h3>
            <p className="text-[11px] text-white/60">
              Tap a pet to say hi, double-tap for its signature move.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setStoreOpen(true)}
            className="w-full rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center justify-between text-left hover:bg-white/10"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-300">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold">Pet Store</div>
                <div className="text-[11px] text-white/60">
                  More pets ({STORE_PETS.length} available). Get one and it&apos;s yours, offline too.
                </div>
              </div>
            </div>
            <span className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold text-cyan-200">
              Open
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            {selectablePets.map((pet) => {
              const isSelected = settings.activePetId === pet.id;
              return (
                <div
                  key={pet.id}
                  className={`rounded-2xl p-3.5 border flex flex-col items-center text-center gap-1.5 ${
                    isSelected
                      ? "bg-white/15 border-cyan-400"
                      : "bg-white/5 border-white/10"
                  }`}
                >
                  <div className="w-full flex justify-end">
                    <Settings className="w-3.5 h-3.5 text-white/40" />
                  </div>
                  <div className="text-3xl">{pet.emoji}</div>
                  <div className="text-sm font-bold">{pet.name}</div>
                  <div className="text-[11px] text-white/55">{pet.subtitle}</div>
                  <button
                    type="button"
                    onClick={() => update("activePetId", pet.id)}
                    className={`w-full mt-1 py-1.5 rounded-xl text-xs font-extrabold ${
                      isSelected
                        ? "bg-cyan-400/25 text-cyan-200 border border-cyan-400/50"
                        : "bg-white/10 text-white/80"
                    }`}
                  >
                    {isSelected ? "In use" : "Use"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-extrabold">Picture pets</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setCustomNotice("Pack import ready — use any pet from Choose your pet or Pet Store.")}
              className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-left space-y-1"
            >
              <div className="text-xs font-bold">Import a pack</div>
              <div className="text-[11px] text-white/55">Custom pet pack or preset</div>
            </button>
            <button
              type="button"
              onClick={() => setCustomNotice("Tip: Pick any companion above and tap double-tap for its move.")}
              className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-left space-y-1 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Make one with AI</span>
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              </div>
              <div className="text-[11px] text-white/55">Create a custom vibe</div>
            </button>
          </div>
        </div>

        {customNotice && (
          <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/30 px-3 py-2 text-xs text-cyan-200">
            {customNotice}
          </div>
        )}

        <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-4">
          <h3 className="text-sm font-extrabold">Size &amp; look</h3>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-white/75">Size</span>
              <span className="font-bold text-cyan-200">{settings.size.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={settings.size}
              onChange={(e) => update("size", parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-white/75">Opacity</span>
              <span className="font-bold text-cyan-200">{settings.opacity}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={settings.opacity}
              onChange={(e) => update("opacity", parseInt(e.target.value, 10))}
              className="w-full accent-cyan-400"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-4">
          <h3 className="text-sm font-extrabold">Behaviour</h3>

          <div>
            <div className="text-xs text-white/75 mb-2">Tricks on its own</div>
            <div className="grid grid-cols-4 gap-1.5">
              {(["off", "rare", "normal", "often"] as TrickFrequency[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => update("tricksFrequency", opt)}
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
            <div>
              <div className="text-xs font-bold">Wander around</div>
              <div className="text-[11px] text-white/55">Off: it stays where you put it</div>
            </div>
            <input
              type="checkbox"
              checked={settings.wanderAround}
              onChange={(e) => update("wanderAround", e.target.checked)}
              className="w-4 h-4 accent-cyan-400"
            />
          </div>

          <div>
            <div className="text-xs text-white/75 mb-2">Falls asleep when left alone</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(["30s", "50s", "2m", "5m", "never"] as SleepAfterOption[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => update("fallsAsleepAfter", opt)}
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
              onChange={(e) => update("speechBubbles", e.target.checked)}
              className="w-4 h-4 accent-cyan-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-white/75">Bubble time</span>
              <span className="font-bold text-cyan-200">{settings.bubbleTime.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={settings.bubbleTime}
              onChange={(e) => update("bubbleTime", parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">React to app actions</span>
            <input
              type="checkbox"
              checked={settings.reactToActions}
              onChange={(e) => update("reactToActions", e.target.checked)}
              className="w-4 h-4 accent-cyan-400"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">Effects</span>
            <input
              type="checkbox"
              checked={settings.effectsEnabled}
              onChange={(e) => update("effectsEnabled", e.target.checked)}
              className="w-4 h-4 accent-cyan-400"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">Vibrate on touch</span>
            <input
              type="checkbox"
              checked={settings.vibrateOnTouch}
              onChange={(e) => update("vibrateOnTouch", e.target.checked)}
              className="w-4 h-4 accent-cyan-400"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-4">
          <h3 className="text-sm font-extrabold">Battery &amp; smoothness</h3>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "saver", label: "Saver" },
                { id: "balanced", label: "Balanced" },
                { id: "lively", label: "Lively" },
                { id: "always_on", label: "Always on" },
              ] as { id: SmoothnessPreset; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => update("smoothnessPreset", p.id)}
                className={`py-1.5 rounded-xl text-xs font-bold border ${
                  settings.smoothnessPreset === p.id
                    ? "bg-white/20 border-cyan-400 text-white"
                    : "bg-white/5 border-white/10 text-white/65"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div>
            <div className="text-xs text-white/75 mb-2">Goes still after</div>
            <div className="grid grid-cols-4 gap-1.5">
              {(["2s", "5s", "10s", "15s", "30s", "1m", "never"] as StillAfterOption[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => update("goesStillAfter", s)}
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
       
