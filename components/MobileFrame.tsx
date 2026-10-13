"use client";

import React from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  Wifi,
  Battery,
  Signal,
  Home,
  FileHeart,
  Calendar,
  Layers,
  Sparkles,
} from "lucide-react";

export const MobileFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { viewMode, role, setRole } = useGlobalState();

  if (viewMode === "responsive") {
    return <div className="w-full">{children}</div>;
  }

  return (
    <div className="py-8 px-4 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-slate-900/5">
      {/* Simulation Info Banner */}
      <div className="mb-4 text-center max-w-md">
        <div className="inline-flex items-center space-x-2 bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-semibold border border-emerald-300">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Flutter APK Viewport Simulation (Android 14 / iOS 18)</span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1">
          Testing native mobile responsive layout, safe areas, and touch ergonomics
        </p>
      </div>

      {/* Phone Hardware Mockup */}
      <div className="relative w-full max-w-[410px] h-[844px] bg-slate-900 rounded-[48px] p-3 shadow-2xl ring-1 ring-slate-800/80 shadow-emerald-950/20">
        {/* Dynamic Island / Camera Notch */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-50 flex items-center justify-end px-3">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-800 ring-1 ring-slate-700/50" />
        </div>

        {/* Screen Bezel */}
        <div className="relative w-full h-full bg-[#fbfdfc] rounded-[38px] overflow-hidden flex flex-col border border-emerald-100">
          {/* Mobile Status Bar */}
          <div className="h-10 w-full bg-white/90 backdrop-blur-md px-6 flex items-center justify-between text-[11px] font-semibold text-slate-700 border-b border-emerald-50 z-40 shrink-0">
            <span>09:41</span>
            <div className="flex items-center space-x-1.5 text-slate-600">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5 text-emerald-600" />
            </div>
          </div>

          {/* Screen Scrollable Body */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 pb-20">
            {children}
          </div>

          {/* Flutter Native Bottom Navigation Bar */}
          <div className="absolute bottom-0 inset-x-0 h-16 bg-white/95 backdrop-blur-md border-t border-emerald-100 flex items-center justify-around px-2 z-40">
            <button
              onClick={() => setRole("patient")}
              className={`flex flex-col items-center justify-center space-y-1 ${
                role === "patient" ? "text-emerald-700 font-bold" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <FileHeart className="w-4 h-4" />
              <span className="text-[10px]">Patient</span>
            </button>

            <button
              onClick={() => setRole("doctor")}
              className={`flex flex-col items-center justify-center space-y-1 ${
                role === "doctor" ? "text-emerald-700 font-bold" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span className="text-[10px]">Doctor OPD</span>
            </button>

            <button
              onClick={() => setRole("hospital")}
              className={`flex flex-col items-center justify-center space-y-1 ${
                role === "hospital" ? "text-emerald-700 font-bold" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span className="text-[10px]">Hospital</span>
            </button>
          </div>

          {/* Android / iOS Home Indicator Line */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-300 rounded-full z-50 pointer-events-none" />
        </div>
      </div>
    </div>
  );
};
