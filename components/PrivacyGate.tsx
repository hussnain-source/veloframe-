"use client";

import React, { useState } from "react";
import { Zap, ShieldCheck, Check } from "lucide-react";

type PrivacyGateProps = {
  onAccept: (dontShowAgain: boolean) => void;
};

export default function PrivacyGate({ onAccept }: PrivacyGateProps) {
  const [agreed, setAgreed] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleContinue = () => {
    if (!agreed) return;
    onAccept(dontShowAgain);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl">
      <div className="ios-glass max-w-md w-full rounded-[32px] p-6 space-y-5 text-white">
        {/* Logo + Title */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 shrink-0">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight">VeloFrame</div>
            <div className="text-xs text-cyan-200/80 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" /> Privacy & Terms Notice
            </div>
          </div>
        </div>

        {/* Privacy Policy Summary */}
        <div className="ios-glass rounded-2xl p-4 max-h-48 overflow-y-auto text-xs text-white/80 space-y-2 leading-relaxed">
          <p className="font-bold text-white">Privacy Policy Summary</p>
          <p>
            1. <b>On-Device Processing:</b> Photos, videos, and 3D depth/frame previews are processed locally in your browser rather than uploaded to a central media server.
          </p>
          <p>
            2. <b>Local Preferences:</b> Your selected wallpaper, display handle, and privacy choices may be stored locally on your device.
          </p>
          <p>
            3. <b>Third-Party Platforms:</b> Exporting videos or connecting external platforms follows those platforms&apos; own rules and policies.
          </p>
        </div>

        {/* Agreement Checkbox */}
        <button
          type="button"
          onClick={() => setAgreed(!agreed)}
          className="w-full flex items-center gap-3 text-left"
        >
          <span
            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
              agreed ? "bg-cyan-400 border-cyan-400 text-black" : "border-white/30 bg-white/5"
            }`}
          >
            {agreed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
          <span className="text-xs text-white/90 font-medium">
            I have read and agree to the VeloFrame Privacy Policy.
          </span>
        </button>

        {/* Don't Show Again Option */}
        <button
          type="button"
          onClick={() => setDontShowAgain(!dontShowAgain)}
          className="w-full flex items-center gap-3 text-left"
        >
          <span
            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
              dontShowAgain ? "bg-purple-400 border-purple-400 text-black" : "border-white/30 bg-white/5"
            }`}
          >
            {dontShowAgain && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </span>
          <span className="text-xs text-white/75">
            Don&apos;t show again on future visits
          </span>
        </button>

        {/* Continue Button */}
        <button
          type="button"
          disabled={!agreed}
          onClick={handleContinue}
          className={`ios-glass-btn w-full py-3.5 rounded-2xl text-sm font-extrabold transition ${
            agreed
              ? "text-white bg-gradient-to-r from-cyan-500/40 to-purple-500/40"
              : "opacity-40 cursor-not-allowed text-white/60"
          }`}
        >
          Agree & Enter Studio
        </button>
      </div>
    </div>
  );
}
