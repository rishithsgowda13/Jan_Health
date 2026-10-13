"use client";

import React from "react";
import { useGlobalState } from "@/GlobalStateContext";
import { MobileFrame } from "@/components/MobileFrame";
import { PatientDashboard } from "@/components/patient/PatientDashboard";
import { DoctorDashboard } from "@/components/doctor/DoctorDashboard";
import { HospitalDashboard } from "@/components/hospital/HospitalDashboard";
import { User, Stethoscope, Building2, Smartphone, ShieldCheck, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { role, setRole, viewMode } = useGlobalState();

  return (
    <div className="w-full">
      {/* Quick Role & Mode Switcher strip (visible in responsive mode) */}
      {viewMode === "responsive" && (
        <div className="bg-emerald-50/60 border-b border-emerald-100 py-2.5 px-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-slate-700">Active Dashboard Portal:</span>
              <div className="inline-flex rounded-lg bg-white p-0.5 border border-emerald-200 shadow-xs">
                <button
                  onClick={() => setRole("patient")}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-md transition-all font-semibold ${
                    role === "patient"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-emerald-700"
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>1. Patient</span>
                </button>
                <button
                  onClick={() => setRole("doctor")}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-md transition-all font-semibold ${
                    role === "doctor"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-emerald-700"
                  }`}
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>2. Doctor</span>
                </button>
                <button
                  onClick={() => setRole("hospital")}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-md transition-all font-semibold ${
                    role === "hospital"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-emerald-700"
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>3. Hospital</span>
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-slate-600">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                ABDM Compliant PHR
              </span>
              <span className="hidden md:inline text-slate-300">|</span>
              <span className="hidden md:flex items-center gap-1 text-emerald-800 font-medium">
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                Flutter APK Ready Layout
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Content inside MobileFrame (handles both desktop full view and Flutter device simulator) */}
      <div className={viewMode === "responsive" ? "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" : ""}>
        <MobileFrame>
          {role === "patient" && <PatientDashboard />}
          {role === "doctor" && <DoctorDashboard />}
          {role === "hospital" && <HospitalDashboard />}
        </MobileFrame>
      </div>
    </div>
  );
}
