"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import { PatientHeaderHero } from "./PatientHeaderHero";
import { LabPanelsBiomarkers } from "./LabPanelsBiomarkers";
import { LongitudinalCharts } from "./LongitudinalCharts";
import { ReportUploadManager } from "./ReportUploadManager";
import { AIAssistantChat } from "./AIAssistantChat";
import { AppointmentPrepAndReminders } from "./AppointmentPrepAndReminders";
import { AccountProfileModal } from "./AccountProfileModal";
import {
  Activity,
  UploadCloud,
  MessageSquare,
  CalendarCheck,
  User,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const PatientDashboard: React.FC = () => {
  const { patient } = useGlobalState();
  const [activeTab, setActiveTab] = useState<"biomarkers" | "upload" | "ai" | "prep">("biomarkers");
  const [searchQuery, setSearchQuery] = useState("");
  const [showProfileModal, setShowProfileModal] = useState(false);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Patient Sub-navigation Bar */}
      <div className="bg-white rounded-2xl border border-emerald-100 p-2 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => setActiveTab("biomarkers")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "biomarkers"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/60"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Lab Biomarkers & Summary</span>
          </button>

          <button
            onClick={() => setActiveTab("upload")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "upload"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/60"
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Reports ({patient.uploadedReports.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("ai")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "ai"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/60"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>AI Health Assistant</span>
          </button>

          <button
            onClick={() => setActiveTab("prep")}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "prep"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/60"
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Appointment Prep & Meds</span>
          </button>
        </div>

        {/* Patient Profile & ABHA Identity Quick Pill */}
        <div className="flex items-center space-x-2 px-2">
          <button
            onClick={() => setShowProfileModal(true)}
            className="flex items-center space-x-2 text-xs font-semibold text-slate-700 hover:text-emerald-700 bg-slate-50 hover:bg-emerald-50 px-3 py-1.5 rounded-xl border border-slate-200 transition-colors"
          >
            <User className="w-3.5 h-3.5 text-emerald-600" />
            <span>{patient.name}</span>
            <Badge variant="brand" className="text-[10px] py-0 px-1.5">
              ABHA
            </Badge>
          </button>
        </div>
      </div>

      {/* Tab 1: Primary Exam Summary & Biomarker View (Matching User Reference Image) */}
      {activeTab === "biomarkers" && (
        <div className="space-y-6">
          {/* Top Hero Section: Exam Summary with Doctor + 4 Vitals Sparklines + Search Bar */}
          <PatientHeaderHero
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenProfile={() => setShowProfileModal(true)}
            onOpenAppointmentPrep={() => setActiveTab("prep")}
          />

          {/* 2-Column Medical Layout (Matching User Reference Image) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Middle Main Section: Collapsible Lab Panels with Horizontal Gauge Sliders (8 cols) */}
            <div className="lg:col-span-8">
              <LabPanelsBiomarkers
                searchQuery={searchQuery}
                onOpenChatWithQuery={(q) => {
                  setActiveTab("ai");
                }}
              />
            </div>

            {/* Right Column: Longitudinal Multi-Year Line Charts & Component Selector (4 cols) */}
            <div className="lg:col-span-4">
              <LongitudinalCharts />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Medical Report Upload & Extraction Pipeline */}
      {activeTab === "upload" && <ReportUploadManager />}

      {/* Tab 3: Personal Health AI Assistant */}
      {activeTab === "ai" && <AIAssistantChat />}

      {/* Tab 4: Appointment Prep, Meds & Reminders */}
      {activeTab === "prep" && <AppointmentPrepAndReminders />}

      {/* Profile & Settings Modal */}
      <AccountProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />
    </div>
  );
};
