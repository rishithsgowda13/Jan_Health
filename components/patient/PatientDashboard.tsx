"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import { PatientUploadVerify } from "./PatientUploadVerify";
import { PatientUnderstandShare } from "./PatientUnderstandShare";
import { LabPanelsBiomarkers } from "./LabPanelsBiomarkers";
import { PatientHeaderHero } from "./PatientHeaderHero";
import { LongitudinalCharts } from "./LongitudinalCharts";
import { AccountProfileModal } from "./AccountProfileModal";
import {
  FileText,
  Activity,
  UploadCloud,
  Share2,
  User,
  Sliders,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const PatientDashboard: React.FC = () => {
  const { patient } = useGlobalState();
  // PDF layout sub-navigation matching Page 1 & Page 2:
  // "upload-verify": PDF Page 1 (Upload and verify reports)
  // "trends-share": PDF Page 2 (Understand, track and share)
  // "panels": Collapsible Biomarkers & Gauges (Original detailed view)
  const [activeTab, setActiveTab] = useState<"upload-verify" | "trends-share" | "panels">("upload-verify");
  const [searchQuery, setSearchQuery] = useState("");
  const [showProfileModal, setShowProfileModal] = useState(false);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Emerald Patient Portal Sub-Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-[#E6EBE8] p-2 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => setActiveTab("upload-verify")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "upload-verify"
                ? "bg-[#0A6640] text-white shadow-xs"
                : "text-[#4A6357] hover:text-[#142B21] hover:bg-[#F2F7F4]"
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload & Verify (Page 1)</span>
          </button>

          <button
            onClick={() => setActiveTab("trends-share")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "trends-share"
                ? "bg-[#0A6640] text-white shadow-xs"
                : "text-[#4A6357] hover:text-[#142B21] hover:bg-[#F2F7F4]"
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Understand, Track & Share (Page 2)</span>
          </button>

          <button
            onClick={() => setActiveTab("panels")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "panels"
                ? "bg-[#0A6640] text-white shadow-xs"
                : "text-[#4A6357] hover:text-[#142B21] hover:bg-[#F2F7F4]"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Biomarker Panels & Vitals</span>
          </button>
        </div>

        {/* Profile Pill */}
        <div className="flex items-center space-x-2 px-2">
          <button
            onClick={() => setShowProfileModal(true)}
            className="flex items-center space-x-2 text-xs font-semibold text-[#142B21] hover:text-[#0A6640] bg-[#F2F7F4] hover:bg-[#E6F4EA] px-3 py-1.5 rounded-xl border border-[#D9E5DE] transition-colors"
          >
            <User className="w-3.5 h-3.5 text-[#0A6640]" />
            <span>{patient.name}</span>
            <Badge variant="brand" className="text-[10px] py-0 px-1.5 bg-[#0A6640]">
              ABHA
            </Badge>
          </button>
        </div>
      </div>

      {/* Tab 1: Upload & Verify (Exact PDF Page 1) */}
      {activeTab === "upload-verify" && (
        <PatientUploadVerify onGoToTrends={() => setActiveTab("trends-share")} />
      )}

      {/* Tab 2: Understand, Track and Share (Exact PDF Page 2) */}
      {activeTab === "trends-share" && <PatientUnderstandShare />}

      {/* Tab 3: Detailed Biomarker Gauges & Multi-Year Curves */}
      {activeTab === "panels" && (
        <div className="space-y-6">
          <PatientHeaderHero
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenProfile={() => setShowProfileModal(true)}
            onOpenAppointmentPrep={() => setActiveTab("trends-share")}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <LabPanelsBiomarkers
                searchQuery={searchQuery}
                onOpenChatWithQuery={() => setActiveTab("trends-share")}
              />
            </div>
            <div className="lg:col-span-4">
              <LongitudinalCharts />
            </div>
          </div>
        </div>
      )}

      {/* Profile & Settings Modal */}
      <AccountProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />
    </div>
  );
};
