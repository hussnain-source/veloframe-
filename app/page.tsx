"use client";

import React, { useState } from "react";
import { Zap, Upload, Download, Sparkles } from "lucide-react";

export default function VeloFrameStudio() {
  const [handle, setHandle] = useState("HUXNAIN_VIP");

  return (
    <main className="min-h-screen bg-[#050508] text-white p-6 flex flex-col items-center justify-center">
      <div className="max-w-md w-full bg-[#0b0d17] border border-white/10 rounded-3xl p-6 shadow-2xl text-center">
        <div className="flex justify-center mb-4">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <Zap className="h-6 w-6 text-white" />
          </div>
        </div>
        <h1 className="text-xl font-extrabold bg-gradient-to-r from-white via-cyan-200 to-purple-300 bg-clip-text text-transparent">
          VeloFrame Live Studio
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Soft-Launch Mobile Node v1.0
        </p>

        <div className="my-6 p-6 rounded-2xl bg-[#05060c] border border-cyan-500/30 shadow-[0_0_30px_rgba(0,240,255,0.15)]">
          <div className="h-36 w-36 mx-auto rounded-full border-4 border-cyan-400 bg-gradient-to-tr from-cyan-950 to-purple-950 flex items-center justify-center shadow-lg shadow-cyan-400/20">
            <Sparkles className="h-10 w-10 text-cyan-300 animate-pulse" />
          </div>
          <div className="mt-4 font-bold text-sm tracking-wide text-cyan-200">
            @{handle}
          </div>
          <div className="inline-block mt-2 px-3 py-0.5 rounded-full bg-red-500/20 border border-red-500/40 text-[10px] font-bold text-red-400 uppercase tracking-widest">
            ● LIVE SHIELD
          </div>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-center font-bold focus:outline-none focus:border-cyan-400"
            placeholder="Enter handle..."
          />

          <button 
            onClick={() => alert("VeloFrame Engine Ready! Exporting preview...")}
            className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 font-extrabold py-3 rounded-xl text-sm shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
          >
            <Download className="h-4 w-4" /> Export Live Avatar Loop
          </button>
        </div>
      </div>
    </main>
  );
}
