"use client";

import React from "react";
import { Zap, X, Link2, ShieldCheck } from "lucide-react";

type ConnectPopupProps = {
  onConnect: () => void;
  onClose: () => void;
};

export default function ConnectPopup({ onConnect, onClose }: ConnectPopupProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl">
      <div className="ios-glass max-w-md w-full rounded-[32px] p-6 space-y-5 text-white">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 shrink-0">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-lg font-extrabold tracking-tight">Connect VeloFrame</div>
              <div className="text-xs text-sky-200/80 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-300" /> Secure Tumblr login
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close connect popup"
            className="ios-glass-btn p-2 rounded-full text-white/70 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-white/75 leading-relaxed">
          Sign in with Tumblr to link your account to VeloFrame. You&apos;ll be redirected to
          Tumblr to approve access, then brought straight back to the app.
        </p>

        <div className="rounded-2xl bg-white/5 border border-white/10 p-3 text-[11px] text-white/60 leading-relaxed">
          VeloFrame only uses this connection to confirm your Tumblr handle. You can disconnect at
          any time from the Connect tab.
        </div>

        <div className="space-y-2.5">
          <a
            href="/api/auth/tumblr"
            onClick={onConnect}
            className="ios-glass-btn w-full py-3.5 rounded-2xl text-sm font-extrabold text-white bg-gradient-to-r from-sky-500/40 to-cyan-500/40 flex items-center justify-center gap-2"
          >
            <Link2 className="w-4 h-4" /> Connect with Tumblr
          </a>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-xs font-bold text-white/55 hover:text-white/80 transition"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
