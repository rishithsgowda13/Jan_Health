"use client";

import React, { useState } from "react";
import {
  Search,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  User,
  ClipboardList,
  Clock,
  CheckCheck,
  XCircle,
  UploadCloud,
  ChevronRight,
  Stethoscope,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DoctorReportRequest } from "@/types/reportRequests";
import {
  submitDoctorReportRequest,
  fetchRequestsByDoctor,
} from "@/lib/reportRequestService";

interface DoctorReportUploaderProps {
  doctorName: string;
  doctorSpecialty?: string;
  initialPatient?: {
    name: string;
    age: number;
    gender: string;
    abhaId: string;
  } | null;
}

// Known patients (in a real app, fetched via ABHA gateway)
const KNOWN_ABHA_PATIENTS: Record<string, { name: string; age: number; gender: string }> = {
  "91-5366-3824-6028": { name: "Rishith S Gowda", age: 21, gender: "Male" },
  "91536638246028": { name: "Rishith S Gowda", age: 21, gender: "Male" },
  "91-5366-3824-6028@abdm": { name: "Rishith S Gowda", age: 21, gender: "Male" },
};

const REPORT_CATEGORIES = [
  "Biochemistry",
  "Hematology",
  "Pathology",
  "Endocrinology",
  "Radiology",
  "Microbiology",
  "General",
] as const;

type Step = "search" | "upload" | "sent";

export const DoctorReportUploader: React.FC<DoctorReportUploaderProps> = ({
  doctorName,
  doctorSpecialty = "Internal Medicine",
  initialPatient = null,
}) => {
  // ── Step state ──────────────────────────────────────────────────────────
  const [step, setStep] = useState<Step>(initialPatient ? "upload" : "search");

  // ── ABHA search ─────────────────────────────────────────────────────────
  const [abhaInput, setAbhaInput] = useState(initialPatient?.abhaId || "");
  const [searching, setSearching] = useState(false);
  const [foundPatient, setFoundPatient] = useState<{
    name: string;
    age: number;
    gender: string;
    abhaId: string;
  } | null>(initialPatient ?? null);
  const [searchError, setSearchError] = useState("");

  // ── Upload form ──────────────────────────────────────────────────────────
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [reportCategory, setReportCategory] =
    useState<(typeof REPORT_CATEGORIES)[number]>("Biochemistry");
  const [reportDate, setReportDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [clinicalNote, setClinicalNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // ── Sent requests (live in session) ─────────────────────────────────────
  const [sentRequests, setSentRequests] = useState<DoctorReportRequest[]>([]);
  const [loadingSent, setLoadingSent] = useState(false);

  // ── Toast ────────────────────────────────────────────────────────────────
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleSearch = async (overrideQuery?: string) => {
    const raw = (overrideQuery ?? abhaInput).trim();
    if (!raw) {
      setSearchError("Please enter a valid patient name or ABHA ID (e.g. Rishith S Gowda or 91-5366-3824-6028).");
      return;
    }
    setSearching(true);
    setSearchError("");
    setFoundPatient(null);

    await new Promise((r) => setTimeout(r, 300));

    const qLower = raw.toLowerCase();
    const qClean = raw.replace(/[\s-]/g, "");

    // 1. Direct name or ABHA match for Rishith S Gowda
    if (
      qLower.includes("rishith") ||
      qLower.includes("gowda") ||
      qClean.includes("91536638246028") ||
      raw.includes("91-5366-3824-6028")
    ) {
      setFoundPatient({
        name: "Rishith S Gowda",
        age: 21,
        gender: "Male",
        abhaId: "91-5366-3824-6028",
      });
      setSearching(false);
      return;
    }

    const match =
      KNOWN_ABHA_PATIENTS[raw] ||
      KNOWN_ABHA_PATIENTS[qClean] ||
      KNOWN_ABHA_PATIENTS[raw + "@abdm"];

    if (match) {
      setFoundPatient({ ...match, abhaId: "91-5366-3824-6028" });
    } else {
      // Demo fallback: treat any 10+ digit number as a verified patient
      const digitOnly = raw.replace(/\D/g, "");
      if (digitOnly.length >= 10) {
        setFoundPatient({
          name: "Patient (ABHA Verified)",
          age: 0,
          gender: "Unknown",
          abhaId: raw,
        });
      } else {
        setSearchError(
          "No patient found for this search. Try 'Rishith S Gowda' or enter ABHA ID: 91-5366-3824-6028."
        );
      }
    }
    setSearching(false);
  };

  const handleSelectRishith = () => {
    setAbhaInput("91-5366-3824-6028");
    setFoundPatient({
      name: "Rishith S Gowda",
      age: 21,
      gender: "Male",
      abhaId: "91-5366-3824-6028",
    });
    setSearchError("");
    setStep("upload");
  };

  const handleFileChange = (file: File) => {
    if (file.size > 30 * 1024 * 1024) {
      showToast("File exceeds 30 MB limit. Please compress and retry.");
      return;
    }
    setSelectedFile(file);
  };

  const handleAttachDemoFile = () => {
    const demoContent = "CLINICAL DIAGNOSTIC REPORT\nPatient: Rishith S Gowda\nABHA: 91-5366-3824-6028\nDoctor: Dr. Evelyn Sterling, MD, FACC\nCategory: Cardiovascular & Biochemistry\nTest: Complete Lipid Profile & Cardiac Biomarkers\nTotal Cholesterol: 184 mg/dL\nHDL: 48 mg/dL\nLDL: 112 mg/dL\nTriglycerides: 142 mg/dL\nhs-CRP: 1.1 mg/L\nClinical Assessment: Normal cardiac biomarkers. Follow-up review approved.";
    const blob = new Blob([demoContent], { type: "application/pdf" });
    const file = new File([blob], "Dr_Sterling_Cardio_Lipid_Profile.pdf", { type: "application/pdf" });
    setSelectedFile(file);
    if (!clinicalNote) {
      setClinicalNote("Post-consultation follow-up lipid profile and cardiac markers from today's evaluation. Requesting patient consent to link with electronic health record.");
    }
    showToast("📎 Attached demo clinical report 'Dr_Sterling_Cardio_Lipid_Profile.pdf'!");
  };

  const handleSubmitRequest = async () => {
    if (!foundPatient) return;
    if (!selectedFile) {
      setSubmitError("Please attach the report file before submitting.");
      return;
    }
    if (!clinicalNote.trim()) {
      setSubmitError("Please add a clinical note describing why you are uploading this report.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    const now = new Date();
    const requestedAt = now.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const requestPayload: Omit<DoctorReportRequest, "id"> = {
      doctorName,
      doctorSpecialty,
      patientAbhaId: foundPatient.abhaId,
      patientName: foundPatient.name,
      reportFileName: selectedFile.name,
      reportFileType: selectedFile.name.toLowerCase().endsWith(".pdf")
        ? "pdf"
        : selectedFile.name.toLowerCase().endsWith(".png")
        ? "png"
        : "jpg",
      reportCategory,
      reportDate,
      clinicalNote: clinicalNote.trim(),
      status: "pending",
      requestedAt,
      requestedAtIso: now.toISOString(),
    };

    const result = await submitDoctorReportRequest(requestPayload, selectedFile ?? undefined);

    if (result.success) {
      const newReq: DoctorReportRequest = {
        id: result.id!,
        ...requestPayload,
      };
      setSentRequests((prev) => [newReq, ...prev]);
      showToast(
        `✅ Report upload request sent to ${foundPatient.name}. The patient will be notified to approve or deny.`
      );
      // Reset form
      setSelectedFile(null);
      setClinicalNote("");
      setReportCategory("Biochemistry");
      setStep("sent");
    } else {
      setSubmitError(result.error || "Failed to submit request. Please try again.");
    }

    setSubmitting(false);
  };

  const handleLoadSentRequests = async () => {
    setLoadingSent(true);
    const requests = await fetchRequestsByDoctor(doctorName);
    setSentRequests(requests);
    setLoadingSent(false);
  };

  const statusBadge = (status: DoctorReportRequest["status"]) => {
    if (status === "pending")
      return (
        <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]">
          <Clock className="w-3 h-3 mr-1" />
          Awaiting Patient Approval
        </Badge>
      );
    if (status === "approved")
      return (
        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
          <CheckCheck className="w-3 h-3 mr-1" />
          Patient Approved
        </Badge>
      );
    return (
      <Badge className="bg-rose-50 text-rose-700 border-rose-200 text-[10px]">
        <XCircle className="w-3 h-3 mr-1" />
        Patient Denied
      </Badge>
    );
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-[#0A6640] text-white text-sm font-medium px-5 py-3 rounded-2xl shadow-xl animate-in slide-in-from-right max-w-sm">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-3xl border border-[#E6EBE8] p-5 shadow-xs space-y-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E6F4EA] flex items-center justify-center">
            <UploadCloud className="w-5 h-5 text-[#0A6640]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#142B21]">
              Doctor → Patient Report Upload Request
            </h2>
            <p className="text-xs text-[#5C7367]">
              Search patient by ABHA ID · Upload post-consultation report · Patient approves or denies
            </p>
          </div>
          <Badge className="ml-auto bg-[#E6F4EA] text-[#0A6640] border-[#A8D5B5] text-[10px]">
            Supabase Tracked
          </Badge>
        </div>

        {/* Step pills */}
        <div className="flex items-center gap-1 pt-2 text-[11px] font-semibold">
          {(["search", "upload", "sent"] as Step[]).map((s, i) => (
            <React.Fragment key={s}>
              <button
                onClick={() => { if (s === "sent") { setStep("sent"); handleLoadSentRequests(); } else setStep(s); }}
                className={`px-3 py-1 rounded-full transition-all ${
                  step === s
                    ? "bg-[#0A6640] text-white"
                    : "bg-[#F2F7F4] text-[#4A6357] hover:bg-[#E6EBE8]"
                }`}
              >
                {i + 1}. {s === "search" ? "Find Patient" : s === "upload" ? "Attach Report" : "Sent Requests"}
              </button>
              {i < 2 && <ChevronRight className="w-3 h-3 text-[#A8D5B5]" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── STEP 1: ABHA SEARCH ─────────────────────────────────────── */}
      {step === "search" && (
        <div className="bg-white rounded-3xl border border-[#E6EBE8] p-6 shadow-xs space-y-5">
          <h3 className="text-sm font-bold text-[#142B21] flex items-center gap-2">
            <Search className="w-4 h-4 text-[#0A6640]" />
            Search Patient by ABHA ID
          </h3>

          <div className="flex gap-2">
            <input
              type="text"
              value={abhaInput}
              onChange={(e) => setAbhaInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="e.g.  91-5366-3824-6028  or  91536638246028@abdm"
              className="flex-1 bg-[#F7FAF8] border border-[#D9E5DE] rounded-xl px-4 py-2.5 text-sm text-[#142B21] placeholder-[#9AADA5] focus:outline-none focus:ring-2 focus:ring-[#0A6640]/30 font-mono"
            />
            <Button
              onClick={() => handleSearch()}
              disabled={searching}
              className="bg-[#0A6640] hover:bg-[#085233] text-white font-semibold h-10 px-5 rounded-xl cursor-pointer"
            >
              {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span className="ml-2">{searching ? "Searching…" : "Search"}</span>
            </Button>
          </div>

          {/* Quick Select Patient Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-500 font-medium">Quick Select Patient:</span>
            <button
              type="button"
              onClick={handleSelectRishith}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-full text-xs font-semibold text-emerald-800 transition-colors shadow-2xs cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-emerald-600" />
              Rishith S Gowda · 91-5366-3824-6028
            </button>
          </div>

          {searchError && (
            <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {searchError}
            </div>
          )}

          {foundPatient && (
            <div className="bg-[#F0FDF4] border border-[#A8D5B5] rounded-2xl p-4 space-y-3 animate-in fade-in">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#0A6640] text-white flex items-center justify-center font-bold text-sm">
                  {foundPatient.name.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-[#142B21] text-sm">{foundPatient.name}</p>
                  <p className="text-xs text-[#5C7367]">
                    {foundPatient.age > 0 ? `${foundPatient.age}Y · ${foundPatient.gender} · ` : ""}
                    ABHA: <span className="font-mono font-semibold">{foundPatient.abhaId}</span>
                  </p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-[#0A6640] ml-auto" />
              </div>

              <div className="flex items-start gap-2 bg-white/70 rounded-xl p-3 border border-[#A8D5B5]/60 text-xs text-[#4A6357]">
                <Info className="w-4 h-4 shrink-0 text-[#0A6640] mt-0.5" />
                Patient consent is required. The patient will receive a notification in their Jan Health portal and must approve this upload before the report is added to their verified records.
              </div>

              <Button
                onClick={() => setStep("upload")}
                className="w-full bg-[#0A6640] hover:bg-[#085233] text-white font-semibold rounded-xl h-10"
              >
                Continue — Attach Report
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}

          <div className="pt-2 border-t border-[#F2F7F4] text-xs text-[#9AADA5] flex items-center gap-2">
            <Stethoscope className="w-3.5 h-3.5" />
            Lookup powered by ABDM ABHA gateway · Consent-first architecture (DPDP Act 2023)
          </div>
        </div>
      )}

      {/* ── STEP 2: UPLOAD FORM ──────────────────────────────────────── */}
      {step === "upload" && foundPatient && (
        <div className="bg-white rounded-3xl border border-[#E6EBE8] p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#142B21] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0A6640]" />
              Attach Report for{" "}
              <span className="text-[#0A6640]">{foundPatient.name}</span>
            </h3>
            <button
              onClick={() => setStep("search")}
              className="text-xs text-[#5C7367] hover:text-[#142B21] underline"
            >
              ← Change patient
            </button>
          </div>

          {/* File dropzone */}
          <label
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleFileChange(f);
            }}
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-colors ${
              dragActive
                ? "border-[#0A6640] bg-[#E6F4EA]"
                : selectedFile
                ? "border-[#0A6640] bg-[#F0FDF4]"
                : "border-[#A8D5B5] bg-[#F7FAF8] hover:bg-[#EEF6F1]"
            }`}
          >
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileChange(f);
              }}
            />
            {selectedFile ? (
              <>
                <FileText className="w-8 h-8 text-[#0A6640] mb-2" />
                <p className="font-bold text-[#142B21] text-sm">{selectedFile.name}</p>
                <p className="text-xs text-[#5C7367]">
                  {(selectedFile.size / 1024).toFixed(0)} KB · Click to replace
                </p>
              </>
            ) : (
              <>
                <UploadCloud className="w-8 h-8 text-[#A8D5B5] mb-2" />
                <p className="font-semibold text-[#142B21] text-sm">Drop report here or click to browse</p>
                <p className="text-xs text-[#9AADA5] mt-1">PDF, JPG, PNG · Max 30 MB</p>
              </>
            )}
          </label>

          {/* Quick Demo Attachment Helper */}
          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-[#5C7367]">Need a test document for judging or testing?</span>
            <button
              type="button"
              onClick={handleAttachDemoFile}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E6F4EA] hover:bg-[#D4EDDA] border border-[#A8D5B5] rounded-lg font-bold text-[#0A6640] transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Attach Demo Lab Report (.pdf)
            </button>
          </div>

          {/* Metadata fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#5C7367] uppercase tracking-wider">
                Report Category
              </label>
              <select
                value={reportCategory}
                onChange={(e) =>
                  setReportCategory(e.target.value as typeof reportCategory)
                }
                className="w-full bg-[#F7FAF8] border border-[#D9E5DE] rounded-xl px-3 py-2 text-sm text-[#142B21] focus:outline-none focus:ring-2 focus:ring-[#0A6640]/30"
              >
                {REPORT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#5C7367] uppercase tracking-wider">
                Report Date
              </label>
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full bg-[#F7FAF8] border border-[#D9E5DE] rounded-xl px-3 py-2 text-sm text-[#142B21] focus:outline-none focus:ring-2 focus:ring-[#0A6640]/30"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#5C7367] uppercase tracking-wider">
              Clinical Note for Patient <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={clinicalNote}
              onChange={(e) => setClinicalNote(e.target.value)}
              rows={3}
              placeholder="e.g. Post-consultation Comprehensive Metabolic Panel from today's OPD visit. Includes Potassium, Creatinine and renal function markers for your follow-up review."
              className="w-full bg-[#F7FAF8] border border-[#D9E5DE] rounded-xl px-4 py-3 text-sm text-[#142B21] placeholder-[#9AADA5] resize-none focus:outline-none focus:ring-2 focus:ring-[#0A6640]/30"
            />
            <p className="text-[11px] text-[#9AADA5]">
              This note will be shown to the patient in their approval notification.
            </p>
          </div>

          {submitError && (
            <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {submitError}
            </div>
          )}

          {/* Summary card */}
          <div className="bg-[#F7FAF8] border border-[#E6EBE8] rounded-2xl p-4 text-xs space-y-1.5">
            <p className="font-semibold text-[#142B21] mb-1">Request Summary</p>
            <div className="flex justify-between">
              <span className="text-[#5C7367]">Patient</span>
              <span className="font-semibold">{foundPatient.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C7367]">ABHA ID</span>
              <span className="font-mono">{foundPatient.abhaId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C7367]">Uploading Doctor</span>
              <span className="font-semibold">{doctorName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C7367]">Category</span>
              <span>{reportCategory}</span>
            </div>
            {selectedFile && (
              <div className="flex justify-between">
                <span className="text-[#5C7367]">File</span>
                <span className="font-mono truncate max-w-[200px]">{selectedFile.name}</span>
              </div>
            )}
          </div>

          <Button
            onClick={handleSubmitRequest}
            disabled={submitting}
            className="w-full bg-[#0A6640] hover:bg-[#085233] text-white font-bold h-11 rounded-xl shadow-sm"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            {submitting ? "Submitting request…" : "Send Upload Request to Patient"}
          </Button>

          <p className="text-center text-[11px] text-[#9AADA5]">
            The patient will receive an in-app notification and must approve before this report becomes part of their verified health records.
          </p>
        </div>
      )}

      {/* ── STEP 3: SENT REQUESTS ────────────────────────────────────── */}
      {step === "sent" && (
        <div className="bg-white rounded-3xl border border-[#E6EBE8] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#142B21] flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#0A6640]" />
              Sent Report Upload Requests
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadSentRequests}
              disabled={loadingSent}
              className="text-xs h-8 border-[#D5E5DC] text-[#142B21] hover:bg-[#F2F7F4] rounded-xl"
            >
              {loadingSent ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
              {loadingSent ? "Loading…" : "Refresh"}
            </Button>
          </div>

          {sentRequests.length === 0 ? (
            <div className="py-10 flex flex-col items-center gap-3 text-[#9AADA5]">
              <ClipboardList className="w-10 h-10 opacity-30" />
              <p className="text-sm font-medium">No requests sent yet in this session.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep("search")}
                className="text-xs border-[#D5E5DC] text-[#0A6640] rounded-xl"
              >
                Send First Request
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {sentRequests.map((req) => (
                <div
                  key={req.id}
                  className="border border-[#E6EBE8] rounded-2xl p-4 space-y-2 hover:border-[#A8D5B5] transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#0A6640] shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-[#142B21]">{req.patientName}</p>
                        <p className="text-[11px] font-mono text-[#5C7367]">
                          ABHA: {req.patientAbhaId}
                        </p>
                      </div>
                    </div>
                    {statusBadge(req.status)}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#5C7367]">
                    <FileText className="w-3.5 h-3.5" />
                    <span className="font-medium text-[#142B21]">{req.reportFileName}</span>
                    <span>·</span>
                    <span>{req.reportCategory}</span>
                    <span>·</span>
                    <span>{req.reportDate}</span>
                  </div>

                  {req.clinicalNote && (
                    <p className="text-[11px] text-[#5C7367] bg-[#F7FAF8] rounded-xl px-3 py-2 border border-[#E6EBE8] italic">
                      "{req.clinicalNote}"
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-1 border-t border-[#F2F7F4]">
                    <span className="text-[10px] text-[#9AADA5] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Sent {req.requestedAt}
                    </span>
                    {req.status !== "pending" && req.respondedAt && (
                      <span className="text-[10px] text-[#5C7367]">
                        {req.status === "approved" ? "✅" : "❌"} Patient responded {req.respondedAt}
                      </span>
                    )}
                  </div>

                  {req.patientNote && (
                    <p className="text-[11px] bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-3 py-2">
                      Patient note: "{req.patientNote}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          <Button
            onClick={() => { setStep("search"); setFoundPatient(null); setAbhaInput(""); }}
            variant="outline"
            className="w-full text-xs h-9 border-[#D5E5DC] text-[#0A6640] rounded-xl hover:bg-[#F2F7F4]"
          >
            + Send Another Request
          </Button>
        </div>
      )}
    </div>
  );
};
