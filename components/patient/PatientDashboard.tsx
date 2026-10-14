"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import { PatientUploadVerify } from "./PatientUploadVerify";
import { PatientUnderstandShare } from "./PatientUnderstandShare";
import { LabPanelsBiomarkers } from "./LabPanelsBiomarkers";
import { PatientHeaderHero } from "./PatientHeaderHero";
import { LongitudinalCharts } from "./LongitudinalCharts";
import { AccountProfileModal } from "./AccountProfileModal";
import { PatientProfileAndHistory } from "./PatientProfileAndHistory";
import { PatientHomeView } from "./PatientHomeView";
import { PatientReportRequests } from "./PatientReportRequests";
import {
  Home,
  User,
  UploadCloud,
  Share2,
  Sliders,
  CheckCircle2,
  Clock,
  Sparkles,
  Heart,
  Bell,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const PatientDashboard: React.FC = () => {
  const { patient } = useGlobalState();
  const [activeTab, setActiveTab] = useState<
    "health_profile" | "home" | "upload_verify" | "trends_insights" | "panels" | "doctor_requests"
  >("health_profile");

  const [searchQuery, setSearchQuery] = useState("");
  const [showProfileModal, setShowProfileModal] = useState(false);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-['IBM_Plex_Sans',sans-serif]">
      {/* Emerald Patient Portal Navigation Tabs (matching JAN HEALTH Emerald Theme) */}
      <div className="bg-white rounded-2xl border border-[#CFE8DB] p-2 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => setActiveTab("health_profile")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "health_profile"
                ? "bg-[#059669] text-white shadow-xs"
                : "text-[#4B6358] hover:text-[#0B2B20] hover:bg-[#F2FAF6]"
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Health Profile & Past History</span>
            <span className="text-[10px] bg-white/20 text-white px-1.5 py-0.2 rounded font-bold">
              Rishith S Gowda
            </span>
          </button>

          <button
            onClick={() => setActiveTab("home")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "home"
                ? "bg-[#059669] text-white shadow-xs"
                : "text-[#4B6358] hover:text-[#0B2B20] hover:bg-[#F2FAF6]"
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Patient Home</span>
          </button>

          <button
            onClick={() => setActiveTab("upload_verify")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "upload_verify"
                ? "bg-[#059669] text-white shadow-xs"
                : "text-[#4B6358] hover:text-[#0B2B20] hover:bg-[#F2FAF6]"
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload & Verify</span>
          </button>

          <button
            onClick={() => setActiveTab("trends_insights")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "trends_insights"
                ? "bg-[#059669] text-white shadow-xs"
                : "text-[#4B6358] hover:text-[#0B2B20] hover:bg-[#F2FAF6]"
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Trends, Track & Share</span>
          </button>

          <button
            onClick={() => setActiveTab("panels")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "panels"
                ? "bg-[#059669] text-white shadow-xs"
                : "text-[#4B6358] hover:text-[#0B2B20] hover:bg-[#F2FAF6]"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Biomarkers & Vitals Gauges</span>
          </button>

          <button
            onClick={() => setActiveTab("doctor_requests")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "doctor_requests"
                ? "bg-[#059669] text-white shadow-xs"
                : "text-[#4B6358] hover:text-[#0B2B20] hover:bg-[#F2FAF6]"
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Doctor Requests</span>
            <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[9px] bg-amber-100 text-amber-800 font-extrabold">
              NEW
            </span>
          </button>
        </div>

        {/* Profile Pill */}
        <div className="flex items-center space-x-2 px-2">
          <button
            onClick={() => setActiveTab("health_profile")}
            className={`flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 rounded-xl border transition-colors ${
              activeTab === "health_profile"
                ? "bg-[#D1FAE5] text-[#047857] border-[#A8D5B5]"
                : "text-[#0B2B20] hover:text-[#047857] bg-[#F2FAF6] hover:bg-[#D1FAE5] border-[#CFE8DB]"
            }`}
          >
            <div className="w-5 h-5 rounded-full bg-[#059669] text-white flex items-center justify-center font-bold text-[10px]">
              RG
            </div>
            <span>{patient.name}</span>
            <Badge variant="brand" className="text-[10px] py-0 px-1.5 bg-[#047857] text-white">
              ABHA
            </Badge>
          </button>
        </div>
      </div>

      {/* Tab 1: Health Profile & Past Medical History for Rishith S Gowda */}
      {activeTab === "health_profile" && <PatientProfileAndHistory />}

      {/* Tab 2: Patient Home View (Good morning, stats, needs attention, recent reports) */}
      {activeTab === "home" && (
        <PatientHomeView
          onNavigateTab={(tab) => {
            if (tab === "health_profile") setActiveTab("health_profile");
            else if (tab === "upload_verify") setActiveTab("upload_verify");
            else if (tab === "trends_insights" || tab === "sharing_export") setActiveTab("trends_insights");
            else setActiveTab("panels");
          }}
        />
      )}

      {/* Tab 3: Upload & Verify Reports */}
      {activeTab === "upload_verify" && (
        <PatientUploadVerify onGoToTrends={() => setActiveTab("trends_insights")} />
      )}

      {/* Tab 4: Understand, Track and Share */}
      {activeTab === "trends_insights" && <PatientUnderstandShare />}

      {/* Tab 5: Detailed Biomarker Gauges & Multi-Year Curves */}
      {activeTab === "panels" && (
        <div className="space-y-6">
          <PatientHeaderHero
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenProfile={() => setShowProfileModal(true)}
            onOpenAppointmentPrep={() => setActiveTab("trends_insights")}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <LabPanelsBiomarkers
                searchQuery={searchQuery}
                onOpenChatWithQuery={() => setActiveTab("trends_insights")}
              />
            </div>
            <div className="lg:col-span-4">
              <LongitudinalCharts />
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Doctor Report Upload Requests (Approve / Deny Consent Workflow) */}
      {activeTab === "doctor_requests" && (
        <PatientReportRequests
          patientAbhaId={patient.abhaId || "91-5366-3824-6028"}
          patientName={patient.name}
        />
      )}

      {/* Profile & Settings Modal */}
      <AccountProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />
    </div>
  );
};
