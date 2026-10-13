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
