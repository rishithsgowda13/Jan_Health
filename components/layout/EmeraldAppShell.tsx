"use client";

import React, { useState } from "react";
import { useGlobalState, UserRole } from "@/GlobalStateContext";
import {
  FileText,
  TrendingUp,
  Activity,
  Sparkles,
  Share2,
  ClipboardCheck,
  Users,
  Stethoscope,
  Clock,
  Database,
  Layers,
  ShieldAlert,
  Lock,
  Key,
  Search,
  Bell,
  Menu,
  X,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  Building2,
  User,
  Sliders,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Import PDF views
import { PatientUploadVerify } from "@/components/patient/PatientUploadVerify";
import { PatientUnderstandShare } from "@/components/patient/PatientUnderstandShare";
import { DoctorClinicalReview } from "@/components/doctor/DoctorClinicalReview";
import { PlatformOperationsAdmin } from "@/components/hospital/PlatformOperationsAdmin";
import { ModelTrainingStudio } from "@/components/hospital/ModelTrainingStudio";

// Import supplementary modules
import { LabPanelsBiomarkers } from "@/components/patient/LabPanelsBiomarkers";
import { LongitudinalCharts } from "@/components/patient/LongitudinalCharts";
import { PatientHeaderHero } from "@/components/patient/PatientHeaderHero";
import { AIAssistantChat } from "@/components/patient/AIAssistantChat";
import { FloatingChatbot } from "@/components/chatbot/FloatingChatbot";
import { AccountProfileModal } from "@/components/patient/AccountProfileModal";
import { DoctorWorkspaceHeader } from "@/components/doctor/DoctorWorkspaceHeader";
import { DoctorConsultationNotes } from "@/components/doctor/DoctorConsultationNotes";
import { DoctorClinicalSummary } from "@/components/doctor/DoctorClinicalSummary";
import { DoctorReviewQueue } from "@/components/doctor/DoctorReviewQueue";
import { DoctorClinicalReasoning } from "@/components/doctor/DoctorClinicalReasoning";
import { initialAuthorizedPatients, AuthorizedPatientRecord } from "@/doctorMockData";

export const EmeraldAppShell: React.FC = () => {
  const {
    role,
    setRole,
    patient,
    notifications,
    dismissNotification,
  } = useGlobalState();

  // Active section per role
  const [patientTab, setPatientTab] = useState<"records" | "trends" | "home" | "ask-ai" | "sharing">("records");
  const [doctorTab, setDoctorTab] = useState<"clinical-review" | "patients" | "consultations" | "follow-ups">("clinical-review");
  const [adminTab, setAdminTab] = useState<"overview" | "users" | "access" | "data-ops" | "ai-gov" | "audit" | "security">("overview");

  // UI States
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showPatientProfile, setShowPatientProfile] = useState(false);

  // Doctor state
  const [doctorPatients] = useState<AuthorizedPatientRecord[]>(initialAuthorizedPatients);
  const [selectedDocPatient, setSelectedDocPatient] = useState<AuthorizedPatientRecord>(initialAuthorizedPatients[0]);

  // Sidebar item configuration based on role
  const getNavItems = () => {
    if (role === "patient") {
      return [
        { id: "records", label: "Records", icon: FileText, note: "Upload & Verify" },
        { id: "trends", label: "Trends", icon: TrendingUp, note: "Understand & Share" },
        { id: "home", label: "Home", icon: Activity, note: "Vitals & Panels" },
        { id: "ask-ai", label: "Ask AI", icon: Sparkles, note: "Report Assistant" },
        { id: "sharing", label: "Sharing", icon: Share2, note: "Consent & Dr. Rao" },
      ];
    } else if (role === "doctor") {
      return [
        { id: "clinical-review", label: "Clinical review", icon: ClipboardCheck, note: "Intake & Provenance" },
        { id: "patients", label: "Patients", icon: Users, note: "Authorized Scope" },
        { id: "consultations", label: "Consultations", icon: Stethoscope, note: "SOAP & AI Pre-Consult" },
        { id: "follow-ups", label: "Follow-ups", icon: Clock, note: "Triage & Review Queue" },
      ];
    } else {
      return [
        { id: "overview", label: "Overview", icon: Activity, note: "Platform Operations" },
        { id: "users", label: "Users", icon: Users, note: "Staff & Doctors" },
        { id: "access", label: "Access", icon: Key, note: "ABDM Consents" },
        { id: "data-ops", label: "Data ops", icon: Database, note: "Ingestion Queue" },
        { id: "ai-gov", label: "AI governance", icon: Sparkles, note: "Model Registry" },
        { id: "audit", label: "Audit", icon: ShieldAlert, note: "Immutable Logs" },
        { id: "security", label: "Security", icon: Lock, note: "Encryption & Fleet" },
      ];
    }
  };

  const getActiveTab = () => {
    if (role === "patient") return patientTab;
    if (role === "doctor") return doctorTab;
    return adminTab;
  };

  const setActiveTab = (id: string) => {
    if (role === "patient") setPatientTab(id as any);
    else if (role === "doctor") setDoctorTab(id as any);
    else setAdminTab(id as any);
    setIsMobileMenuOpen(false);
  };

  const currentTab = getActiveTab();

  // Search placeholder per role
  const searchPlaceholder =
    role === "patient"
      ? "Search tests, reports, trends..."
      : role === "doctor"
      ? "Search patients, reports, LOINC codes..."
      : "Search models, audit events, queues...";

  // User avatar metadata
  const userMetadata = {
    patient: {
      initials: "PS",
      name: "Priya Sharma",
      roleLabel: "Patient portal",
      portalCode: "P3 P4 P5 P7",
      avatarBg: "bg-[#E6F4EA] text-[#0A6640] border-[#A8D5B5]",
    },
    doctor: {
      initials: "DR",
      name: "Dr. Rao",
      roleLabel: "Doctor portal",
      portalCode: "Verified · D2 to D10",
      avatarBg: "bg-[#EBF3FE] text-[#1B57A6] border-[#B3D1FF]",
    },
    hospital: {
      initials: "AD",
      name: "Ops Admin",
      roleLabel: "Admin portal",
      portalCode: "A1 to A15",
      avatarBg: "bg-[#FFF8E6] text-[#8C5D00] border-[#FFE08A]",
    },
  }[role as "patient" | "doctor" | "hospital"];

  return (
    <div className="min-h-screen bg-[#F7FAF8] flex">
      {/* =========================================================================
          LEFT SIDEBAR (Emerald Theme matching JAN HEALTH Emerald theme.pdf)
      ========================================================================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#E6EBE8] flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#E6EBE8]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#0A6640] flex items-center justify-center text-white font-bold text-lg shadow-xs">
              J
            </div>
            <span className="font-bold text-base tracking-tight text-[#142B21]">
              JAN HEALTH
            </span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden text-[#4A6357] hover:text-[#142B21]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {getNavItems().map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-[#0A6640] text-white shadow-xs font-semibold"
                    : "text-[#4A6357] hover:text-[#142B21] hover:bg-[#EEF6F1]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-white" : "text-[#0A6640]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Role Portal Indicator at Bottom matching PDF */}
        <div className="p-4 pb-8 border-t border-[#E6EBE8] bg-[#F7FAF8]">
          <div className="text-xs font-bold text-[#142B21]">
            {userMetadata.name}
          </div>
          <div className="text-[11px] text-[#5C7367] mt-0.5">
            {userMetadata.roleLabel} · {userMetadata.portalCode}
          </div>
        </div>
      </aside>

      {/* Mobile backdrop overlay */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* =========================================================================
          MAIN CONTAINER (Header + Content Canvas)
      ========================================================================= */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* TOP HEADER BAR */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-xs border-b border-[#E6EBE8] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-[#4A6357] hover:text-[#142B21] rounded-lg hover:bg-[#F2F7F4]"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Search Bar */}
            <div className="relative w-64 sm:w-80 md:w-96">
              <Search className="w-4 h-4 text-[#738C7E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-3 py-1.5 bg-[#F7FAF8] hover:bg-[#F2F7F4] focus:bg-white text-xs text-[#142B21] rounded-xl border border-[#D9E5DE] focus:border-[#0A6640] focus:ring-1 focus:ring-[#0A6640] outline-hidden transition-all placeholder:text-[#738C7E]"
              />
            </div>
          </div>

          {/* Quick Role Switcher Pills + Notification Bell + User Avatar */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Quick 1-click Role Selector */}
            <div className="hidden md:flex items-center bg-[#F2F7F4] p-1 rounded-xl border border-[#D9E5DE] text-xs font-semibold">
              <button
                onClick={() => setRole("patient")}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  role === "patient"
                    ? "bg-[#0A6640] text-white shadow-xs"
                    : "text-[#4A6357] hover:text-[#142B21]"
                }`}
              >
                Patient
              </button>
              <button
                onClick={() => setRole("doctor")}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  role === "doctor"
                    ? "bg-[#0A6640] text-white shadow-xs"
                    : "text-[#4A6357] hover:text-[#142B21]"
                }`}
              >
                Doctor
              </button>
              <button
                onClick={() => setRole("hospital")}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  role === "hospital"
                    ? "bg-[#0A6640] text-white shadow-xs"
                    : "text-[#4A6357] hover:text-[#142B21]"
                }`}
              >
                Admin
              </button>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="p-2 text-[#4A6357] hover:text-[#142B21] hover:bg-[#F2F7F4] rounded-xl relative transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0A6640]" />
              </button>

              {/* Notification Popover */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E6EBE8] rounded-2xl shadow-lg p-3 z-50 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-[#F2F7F4] font-bold text-[#142B21]">
                    <span>Notifications</span>
                    <span className="text-[10px] text-[#0A6640] font-normal">
                      ABDM Stream
                    </span>
                  </div>
                  <div className="divide-y divide-[#F2F7F4] max-h-60 overflow-y-auto">
                    {notifications.slice(0, 4).map((n: any) => (
                      <div key={n.id} className="py-2 space-y-1">
                        <div className="font-semibold text-[#142B21]">
                          {n.title}
                        </div>
                        <div className="text-[#5C7367] text-[11px]">
                          {n.message}
                        </div>
                        <div className="text-[10px] text-[#738C7E]">
                          {n.time}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Pill */}
            <div className="relative">
              <button
                onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                className="flex items-center space-x-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-[#F7FAF8] hover:bg-[#EEF6F1] border border-[#D9E5DE] transition-colors"
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs border ${userMetadata.avatarBg}`}
                >
                  {userMetadata.initials}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-[#142B21] leading-none">
                    {userMetadata.name}
                  </div>
                  <div className="text-[10px] text-[#5C7367] leading-none mt-0.5">
                    {userMetadata.roleLabel}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#5C7367]" />
              </button>

              {/* Role Switcher Menu */}
              {showRoleDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E6EBE8] rounded-2xl shadow-lg p-2 z-50 text-xs">
                  <div className="px-2 py-1 text-[11px] font-bold text-[#5C7367] uppercase tracking-wider">
                    Switch Workspace Role
                  </div>

                  <button
                    onClick={() => {
                      setRole("patient");
                      setShowRoleDropdown(false);
                    }}
                    className={`w-full flex items-center space-x-2.5 p-2 rounded-xl text-left transition-colors ${
                      role === "patient"
                        ? "bg-[#E6F4EA] text-[#0A6640] font-bold"
                        : "hover:bg-[#F2F7F4] text-[#142B21]"
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#E6F4EA] text-[#0A6640] border border-[#A8D5B5] flex items-center justify-center font-bold text-xs">
                      PS
                    </div>
                    <div>
                      <div>Patient: Priya Sharma</div>
                      <div className="text-[10px] text-[#5C7367]">
                        Upload, Trends & Vitals Record
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setRole("doctor");
                      setShowRoleDropdown(false);
                    }}
                    className={`w-full flex items-center space-x-2.5 p-2 rounded-xl text-left transition-colors ${
                      role === "doctor"
                        ? "bg-[#EBF3FE] text-[#1B57A6] font-bold"
                        : "hover:bg-[#F2F7F4] text-[#142B21]"
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#EBF3FE] text-[#1B57A6] border border-[#B3D1FF] flex items-center justify-center font-bold text-xs">
                      DR
                    </div>
                    <div>
                      <div>Doctor: Dr. Rao</div>
                      <div className="text-[10px] text-[#5C7367]">
                        Clinical Review, Intake & SOAP Notes
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setRole("hospital");
                      setShowRoleDropdown(false);
                    }}
                    className={`w-full flex items-center space-x-2.5 p-2 rounded-xl text-left transition-colors ${
                      role === "hospital"
                        ? "bg-[#FFF8E6] text-[#8C5D00] font-bold"
                        : "hover:bg-[#F2F7F4] text-[#142B21]"
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#FFF8E6] text-[#8C5D00] border border-[#FFE08A] flex items-center justify-center font-bold text-xs">
                      AD
                    </div>
                    <div>
                      <div>Admin: Operations</div>
                      <div className="text-[10px] text-[#5C7367]">
                        Platform Telemetry, Models & Governance
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* =====================================================================
            CONTENT CANVAS (Direct high-fidelity views matching PDF)
        ===================================================================== */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-(--breakpoint-2xl) w-full mx-auto">
          {/* -------------------------------------------------------------
              PATIENT ROLE VIEWS
          ------------------------------------------------------------- */}
          {role === "patient" && (
            <>
              {patientTab === "records" && (
                <PatientUploadVerify onGoToTrends={() => setPatientTab("trends")} />
              )}

              {patientTab === "trends" && <PatientUnderstandShare />}

              {patientTab === "home" && (
                <div className="space-y-6">
                  <PatientHeaderHero
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    onOpenProfile={() => setShowPatientProfile(true)}
                    onOpenAppointmentPrep={() => setPatientTab("trends")}
                  />
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-8">
                      <LabPanelsBiomarkers
                        searchQuery={searchQuery}
                        onOpenChatWithQuery={() => setPatientTab("trends")}
                      />
                    </div>
                    <div className="lg:col-span-4">
                      <LongitudinalCharts />
                    </div>
                  </div>
                </div>
              )}

              {patientTab === "ask-ai" && (
                <div className="max-w-4xl mx-auto">
                  <AIAssistantChat />
                </div>
              )}

              {patientTab === "sharing" && (
                <div className="max-w-4xl mx-auto space-y-6">
                  <div className="bg-white rounded-2xl border border-[#E6EBE8] p-6 shadow-xs space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-[#E6F4EA] text-[#0A6640] flex items-center justify-center">
                        <Share2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-[#142B21]">
                          Clinician Record Sharing & ABDM Consent
                        </h2>
                        <p className="text-xs text-[#5C7367]">
                          Manage real-time data access for Dr. Rao and affiliated ABDM health providers
                        </p>
                      </div>
                    </div>

                    <div className="border border-[#E6EBE8] rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-xs text-[#142B21]">
                          Active Grant: Dr. Rao (Cardiology)
                        </div>
                        <div className="text-[11px] text-[#5C7367] mt-0.5">
                          Granted: 09 Sep 2026 · Valid for 30 days · Scope: Lab Reports, Vitals
                        </div>
                      </div>
                      <Badge className="bg-[#E6F4EA] text-[#0A6640] border-[#A8D5B5]">
                        Active Access
                      </Badge>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setPatientTab("trends")}
                        className="px-4 py-2 bg-[#0A6640] text-white text-xs font-semibold rounded-xl hover:bg-[#085233]"
                      >
                        Adjust Sharing in Trends View
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* -------------------------------------------------------------
              DOCTOR ROLE VIEWS
          ------------------------------------------------------------- */}
          {role === "doctor" && (
            <>
              {doctorTab === "clinical-review" && <DoctorClinicalReview />}

              {doctorTab === "patients" && (
                <div className="space-y-6">
                  <DoctorWorkspaceHeader
                    patients={doctorPatients}
                    activePatient={selectedDocPatient}
                    onSelectPatient={(p: AuthorizedPatientRecord) => setSelectedDocPatient(p)}
                    onRequestAccess={() => {}}
                  />
                  <DoctorClinicalSummary
                    patient={selectedDocPatient}
                    onSaveToEhr={(_summaryText: string) => {}}
                  />
                </div>
              )}

              {doctorTab === "consultations" && (
                <div className="space-y-6">
                  <DoctorConsultationNotes
                    patient={selectedDocPatient}
                    onSaveNote={() => {}}
                  />
                </div>
              )}

              {doctorTab === "follow-ups" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-6">
                    <DoctorReviewQueue
                      alerts={[]}
                      onReviewAlert={() => {}}
                      onOpenPatientRecord={() => {}}
                    />
                  </div>
                  <div className="lg:col-span-6">
                    <DoctorClinicalReasoning
                      patient={selectedDocPatient}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {/* -------------------------------------------------------------
              ADMIN / HOSPITAL ROLE VIEWS
          ------------------------------------------------------------- */}
          {role === "hospital" && (
            <>
              {adminTab === "overview" && <PlatformOperationsAdmin />}

              {adminTab === "ai-gov" && (
                <div className="space-y-6">
                  <ModelTrainingStudio />
                </div>
              )}

              {adminTab !== "overview" && adminTab !== "ai-gov" && (
                <div className="space-y-6">
                  <PlatformOperationsAdmin />
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Patient Profile Modal */}
      <AccountProfileModal
        isOpen={showPatientProfile}
        onClose={() => setShowPatientProfile(false)}
      />

      {/* Floating Circular Chatbot Button on Bottom-Right */}
      <FloatingChatbot />
    </div>
  );
};
