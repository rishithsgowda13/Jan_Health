"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  Heart,
  Activity,
  Droplet,
  Wind,
  Search,
  X,
  Calendar,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  UserCheck,
  Stethoscope,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const PatientHeaderHero: React.FC<{
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenProfile: () => void;
  onOpenAppointmentPrep: () => void;
}> = ({ searchQuery, setSearchQuery, onOpenProfile, onOpenAppointmentPrep }) => {
  const { patient, addVitalRecord } = useGlobalState();
  const [examStatus, setExamStatus] = useState<"Confirmed" | "Pending">("Confirmed");
  const [showLogVital, setShowLogVital] = useState(false);
  const [heartPulse, setHeartPulse] = useState("72");
  const [bpSys, setBpSys] = useState("116");
  const [bpDia, setBpDia] = useState("66");
  const [bloodSugar, setBloodSugar] = useState("80");
  const [spo2, setSpo2] = useState("98");

  const latestVital = patient.vitalsHistory[0] || {
    heartRate: 72,
    bloodPressureSystolic: 116,
    bloodPressureDiastolic: 66,
    bloodSugar: 80,
    spo2: 98,
    temperature: 98.4,
  };

  const upcomingApt = patient.appointments[0];

  const handleSaveVital = (e: React.FormEvent) => {
    e.preventDefault();
    addVitalRecord({
      heartRate: Number(heartPulse),
      bloodPressureSystolic: Number(bpSys),
      bloodPressureDiastolic: Number(bpDia),
      bloodSugar: Number(bloodSugar),
      spo2: Number(spo2),
      temperature: 98.4,
    });
    setShowLogVital(false);
  };

  return (
    <div className="space-y-4">
      {/* Section H: Emergency Red-Flag Banner */}
      <div className="bg-rose-50/90 border border-rose-200/80 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center space-x-2 text-rose-800 font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>
            Medical Alert: If you experience sudden chest pain, shortness of breath, or slurred speech, seek emergency care immediately.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="tel:112"
            className="inline-flex items-center space-x-1 bg-rose-600 hover:bg-rose-700 text-white font-bold px-2.5 py-1 rounded-lg text-[11px] shadow-sm"
          >
            <PhoneCall className="w-3 h-3" />
            <span>Emergency 112 / 108</span>
          </a>
        </div>
      </div>

      {/* Top Hero: Complete Exam Summary with Doctor + Upcoming Visits (Matching Attached Reference Image) */}
      <div className="bg-white rounded-2xl border border-emerald-100 p-5 md:p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left Title & Doctor Graphic */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Friendly Doctor Illustration / Badge */}
            <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-100 to-emerald-100 border border-emerald-200/70 flex items-center justify-center shadow-inner shrink-0 group">
              <div className="w-16 h-16 rounded-full bg-white shadow-md flex items-center justify-center text-emerald-700">
                <Stethoscope className="w-9 h-9 text-emerald-600 transition-transform group-hover:scale-110" />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-1 shadow">
                <UserCheck className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Complete Exam Summary with Dr. Evelyn Sterling
                </h1>
                <Badge variant="brand" className="text-xs">
                  ABDM Verified
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-1.5 font-medium">
                <span className="flex items-center gap-1 text-emerald-800">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  Friday, December 27, 2024
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  8:20 AM EST
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  Sunrise Haven Medical Center
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={onOpenAppointmentPrep}
                  className="h-8 px-3 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  <Activity className="w-3.5 h-3.5 mr-1" />
                  Pre-Appointment Summary
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onOpenProfile}
                  className="h-8 px-3 text-xs border-emerald-200 text-emerald-800 bg-emerald-50/50 hover:bg-emerald-100"
                >
                  Health Profile & Settings
                </Button>
              </div>
            </div>
          </div>

          {/* Right Upcoming Visits Schedule Box */}
          <div className="bg-emerald-50/60 rounded-xl p-4 border border-emerald-100 min-w-[280px] flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block">
                  Upcoming Visits
                </span>
                <h4 className="text-xs font-bold text-slate-900 mt-0.5">
                  {upcomingApt?.hospital || "Sunrise Haven Medical Center"}
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                  {upcomingApt?.location || "432 Serenity Lane, Serenity Springs, CA 90210"}
                </p>
              </div>

              <div className="text-center bg-white px-2.5 py-1.5 rounded-lg border border-emerald-200 shadow-xs shrink-0 ml-3">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block">DEC</span>
                <span className="text-base font-extrabold text-slate-900 leading-none">27</span>
                <span className="text-[9px] text-slate-500 block">2024</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-emerald-100/80">
              <button
                onClick={() => alert("Appointment cancelled and notification sent.")}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => alert("Reschedule window opened. Please choose a slot.")}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-emerald-800 hover:bg-white border border-transparent hover:border-emerald-200 transition-colors"
              >
                Reschedule
              </button>
              <button
                onClick={() => setExamStatus("Confirmed")}
                className={`ml-auto px-3 py-1 rounded-md text-[11px] font-bold shadow-xs transition-colors ${
                  examStatus === "Confirmed"
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                }`}
              >
                {examStatus === "Confirmed" ? "✓ Confirmed" : "Confirm"}
              </button>
            </div>
          </div>
        </div>

        {/* 4 Vitals Cards with Live Sparkline Wave Graphs (Matching Attached Screenshot) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mt-6 pt-5 border-t border-emerald-50">
          {/* Heart Pulse */}
          <div className="bg-white rounded-xl p-3.5 border border-emerald-100 hover:border-emerald-300 shadow-xs transition-all relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Heart className="w-3.5 h-3.5" />
                </span>
                Heart Pulse
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900">{latestVital.heartRate}</span>
              <span className="text-xs text-slate-500 font-medium">bpm</span>
              <span className="ml-auto text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                Normal
              </span>
            </div>
            {/* Sparkline Wave SVG */}
            <div className="mt-2 h-7 w-full">
              <svg viewBox="0 0 100 28" className="w-full h-full stroke-rose-400 fill-none" preserveAspectRatio="none">
                <path
                  d="M0,18 Q15,10 25,18 T50,14 T75,20 T100,12"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M0,18 Q15,10 25,18 T50,14 T75,20 T100,12 L100,28 L0,28 Z"
                  fill="url(#rose-grad)"
                  opacity="0.25"
                />
                <defs>
                  <linearGradient id="rose-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          {/* Blood Pressure */}
          <div className="bg-white rounded-xl p-3.5 border border-emerald-100 hover:border-emerald-300 shadow-xs transition-all relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Activity className="w-3.5 h-3.5" />
                </span>
                Blood Pressure
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-black text-slate-900">
                {latestVital.bloodPressureSystolic}
                <span className="text-slate-500 font-normal text-base">/{latestVital.bloodPressureDiastolic}</span>
              </span>
              <span className="text-xs text-slate-500 font-medium">mmHg</span>
              <span className="ml-auto text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                Normal
              </span>
            </div>
            {/* Sparkline Wave SVG */}
            <div className="mt-2 h-7 w-full">
              <svg viewBox="0 0 100 28" className="w-full h-full stroke-emerald-500 fill-none" preserveAspectRatio="none">
                <path
                  d="M0,16 Q20,24 35,12 T70,16 T100,14"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M0,16 Q20,24 35,12 T70,16 T100,14 L100,28 L0,28 Z"
                  fill="url(#em-grad)"
                  opacity="0.25"
                />
                <defs>
                  <linearGradient id="em-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          {/* Blood Sugar */}
          <div className="bg-white rounded-xl p-3.5 border border-emerald-100 hover:border-emerald-300 shadow-xs transition-all relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                  <Droplet className="w-3.5 h-3.5" />
                </span>
                Blood Sugar
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900">{latestVital.bloodSugar}</span>
              <span className="text-xs text-slate-500 font-medium">mg/dL</span>
              <span className="ml-auto text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                Normal
              </span>
            </div>
            {/* Sparkline Wave SVG */}
            <div className="mt-2 h-7 w-full">
              <svg viewBox="0 0 100 28" className="w-full h-full stroke-teal-500 fill-none" preserveAspectRatio="none">
                <path
                  d="M0,14 Q25,8 45,16 T80,12 T100,15"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M0,14 Q25,8 45,16 T80,12 T100,15 L100,28 L0,28 Z"
                  fill="url(#teal-grad)"
                  opacity="0.25"
                />
                <defs>
                  <linearGradient id="teal-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14b8a6" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          {/* Oxygen Saturation */}
          <div className="bg-white rounded-xl p-3.5 border border-emerald-100 hover:border-emerald-300 shadow-xs transition-all relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center">
                  <Wind className="w-3.5 h-3.5" />
                </span>
                Oxygen Saturation
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-black text-slate-900">{latestVital.spo2}%</span>
              <span className="ml-auto text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                Normal
              </span>
            </div>
            {/* Sparkline Wave SVG */}
            <div className="mt-2 h-7 w-full">
              <svg viewBox="0 0 100 28" className="w-full h-full stroke-cyan-500 fill-none" preserveAspectRatio="none">
                <path
                  d="M0,18 Q30,22 50,14 T85,10 T100,12"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M0,18 Q30,22 50,14 T85,10 T100,12 L100,28 L0,28 Z"
                  fill="url(#cyan-grad)"
                  opacity="0.25"
                />
                <defs>
                  <linearGradient id="cyan-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>

        {/* Search Test Results Bar (Exact match to screenshot bottom) */}
        <div className="mt-4 pt-3 border-t border-emerald-50">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Test Results (e.g. Potassium, Creatinine, Sodium, BUN, Albumin...)"
              className="w-full pl-3.5 pr-20 py-2.5 rounded-xl border border-emerald-200/80 bg-slate-50/50 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center space-x-1.5 text-slate-400">
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="p-1 hover:text-slate-600"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <Search className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
