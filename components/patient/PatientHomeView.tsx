"use client";

import React from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  FileText,
  AlertTriangle,
  Share2,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  UploadCloud,
  MessageSquare,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSavedPatientReports } from "@/lib/patientPersonalReports";

interface PatientHomeViewProps {
  onNavigateTab: (tab: "health_profile" | "upload_verify" | "trends_insights" | "ask_ai" | "sharing_export" | "appointments") => void;
}

export const PatientHomeView: React.FC<PatientHomeViewProps> = ({ onNavigateTab }) => {
  const { patient, uploadedReports, notifications, setActiveClinicalDocId } = useGlobalState();
  const [reports, setReports] = React.useState(getSavedPatientReports());

  React.useEffect(() => {
    setReports(getSavedPatientReports());
  }, [uploadedReports]);

  return (
    <div className="space-y-6 font-['IBM_Plex_Sans',sans-serif] text-[#0B2B20] animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#CFE8DB] shadow-xs">
        <div>
          <div className="text-2xl font-bold text-[#0B2B20]">Good morning, {patient.name}</div>
          <div className="text-xs text-[#4B6358] mt-0.5">
            Your health records and longitudinal telemetry at a glance · ABHA: <strong className="text-[#047857]">{patient.abhaId}</strong>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => onNavigateTab("health_profile")}
            className="bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold h-9 px-4 rounded-xl shadow-xs"
          >
            View Full Health Profile
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>

      {/* 4 Stat Cards matching Emerald Theme page_patient_home.html */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-[#047857] mb-1">Reports</div>
          <div className="text-2xl font-extrabold text-[#0B2B20]">{reports.length}</div>
          <div className="text-[11px] text-[#4B6358] mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-[#059669]" /> Verified in EHR
          </div>
        </div>

        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-[#047857] mb-1">Need your review</div>
          <div className="text-2xl font-extrabold text-[#0B2B20]">1</div>
          <div className="text-[11px] text-amber-700 mt-1 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-500" /> Potassium 5.7 mmol/L
          </div>
        </div>

        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-[#047857] mb-1">Active shares</div>
          <div className="text-2xl font-extrabold text-[#0B2B20]">2</div>
          <div className="text-[11px] text-[#4B6358] mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#059669]" /> Dr. Sterling & Atreum
          </div>
        </div>

        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-[#047857] mb-1">Next appointment</div>
          <div className="text-2xl font-extrabold text-[#0B2B20]">27 Dec</div>
          <div className="text-[11px] text-[#4B6358] mt-1 flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#059669]" /> 8:20 AM with Dr. Sterling
          </div>
        </div>
      </div>

      {/* 2-Column Main Section (1.4fr : 1fr) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (7 cols): Needs Attention & Recent Reports Table */}
        <div className="lg:col-span-7 space-y-5">
          {/* Needs Attention Card */}
          <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Needs your attention</h3>

            <div className="divide-y divide-[#E3F0E9] space-y-1">
              <div className="flex justify-between items-center gap-2 py-2 text-xs">
                <span>Serum Potassium was measured at 5.7 mmol/L (High). Review with clinician.</span>
                <button
                  onClick={() => onNavigateTab("trends_insights")}
                  className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-lg px-3 py-1.5 text-xs font-bold shrink-0 transition-colors"
                >
                  Review
                </button>
              </div>

              <div className="flex justify-between items-center gap-2 py-2 text-xs">
                <span>ABDM health consent token valid for Dr. Evelyn Sterling OPD visit.</span>
                <button
                  onClick={() => onNavigateTab("sharing_export")}
                  className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-lg px-3 py-1.5 text-xs font-bold shrink-0 transition-colors"
                >
                  Check
                </button>
              </div>

              <div className="flex justify-between items-center gap-2 py-2 text-xs">
                <span>Telmisartan 20mg morning dose confirmation and lifestyle DASH diet.</span>
                <button
                  onClick={() => onNavigateTab("health_profile")}
                  className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-lg px-3 py-1.5 text-xs font-bold shrink-0 transition-colors"
                >
                  Update
                </button>
              </div>
            </div>
          </div>

          {/* Recent Reports Table matching Emerald Theme */}
          <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Recent reports</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#E3F0E9] text-[#4B6358]">
                    <th className="text-left py-2 font-semibold">Report</th>
                    <th className="text-left py-2 font-semibold">Date</th>
                    <th className="text-right py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3F0E9]">
                  {reports.map((rep) => {
                    const isUserUploaded = rep.id.startsWith("doc-user-");
                    const isAttention =
                      rep.triage?.severity === "requires_attention" ||
                      rep.triage?.severity === "critical_assistance";

                    return (
                      <tr
                        key={rep.id}
                        onClick={() => {
                          setActiveClinicalDocId(rep.id);
                          onNavigateTab("upload_verify");
                        }}
                        className="cursor-pointer hover:bg-[#F2FAF6] transition-colors"
                      >
                        <td className="py-2.5 font-semibold text-[#0B2B20]">
                          <div className="flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                            <span className="truncate max-w-[160px] sm:max-w-[220px]" title={rep.pdfFileName}>
                              {rep.pdfFileName}
                            </span>
                            {isUserUploaded && (
                              <span className="text-[9px] px-1.5 py-0 rounded bg-[#D1FAE5] text-[#047857] font-bold shrink-0">
                                Uploaded
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 text-[#4B6358] whitespace-nowrap">
                          {rep.dischargeDate || rep.admissionDate || "Today"}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                              isAttention
                                ? "bg-[#FFF1D6] text-[#8A5A00]"
                                : "bg-[#D1FAE5] text-[#047857]"
                            }`}
                          >
                            {isAttention ? "Needs review" : "Completed"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Welcome Box, Notable Changes & Quick Actions */}
        <div className="lg:col-span-5 space-y-5">
          {/* Welcome Box */}
          <div className="bg-[#ECFDF5] border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">
              Welcome: how JAN HEALTH works
            </h3>
            <div className="text-xs text-[#4B6358] leading-relaxed">
              AI explains your reports but does not diagnose.<br />
              You decide who sees your records.<br />
              Your original files and audit hashes are always preserved.
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                size="sm"
                className="bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] text-white text-xs font-semibold rounded-xl h-8 px-4"
              >
                Got it
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onNavigateTab("sharing_export")}
                className="border-[#A7DBC4] text-[#047857] bg-white hover:bg-[#F2FAF6] text-xs font-semibold rounded-xl h-8 px-3"
              >
                Privacy settings
              </Button>
            </div>
          </div>

          {/* Notable Changes */}
          <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Notable changes</h3>
            <div className="text-xs text-[#4B6358] leading-relaxed space-y-1.5">
              <div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#047857] font-semibold mr-1.5">
                  From your data
                </span>
                Potassium is 5.7 mmol/L (borderline elevation under Telmisartan surveillance).
              </div>
              <div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#047857] font-semibold mr-1.5">
                  From your data
                </span>
                Blood pressure reading is 116/66 mmHg (Grade 1 Hypertension under good control).
              </div>
              <div className="text-[11px] text-[#5E7A6D] italic pt-1">
                These may be worth discussing with your doctor. They are not diagnoses.
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Quick actions</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => onNavigateTab("upload_verify")}
                className="bg-gradient-to-r from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] text-white text-xs font-semibold rounded-xl h-9 px-3.5 shadow-xs"
              >
                <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
                Upload report
              </Button>
              <Button
                variant="outline"
                onClick={() => onNavigateTab("ask_ai")}
                className="border-[#A7DBC4] text-[#047857] bg-white hover:bg-[#F2FAF6] text-xs font-semibold rounded-xl h-9 px-3.5"
              >
                <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                Ask AI
              </Button>
              <Button
                variant="outline"
                onClick={() => onNavigateTab("sharing_export")}
                className="border-[#A7DBC4] text-[#047857] bg-white hover:bg-[#F2FAF6] text-xs font-semibold rounded-xl h-9 px-3.5"
              >
                <Share2 className="w-3.5 h-3.5 mr-1.5" />
                Share records
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
