"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Bell,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Stethoscope,
  AlertTriangle,
  Loader2,
  RefreshCcw,
  ShieldCheck,
  Info,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DoctorReportRequest } from "@/types/reportRequests";
import {
  fetchReportRequestsForPatient,
  respondToReportRequest,
} from "@/lib/reportRequestService";

interface PatientReportRequestsProps {
  patientAbhaId: string;
  patientName: string;
  /** Injected for local demo (when Supabase is not live) */
  localRequests?: DoctorReportRequest[];
}

export const PatientReportRequests: React.FC<PatientReportRequestsProps> = ({
  patientAbhaId,
  patientName,
  localRequests = [],
}) => {
  const [requests, setRequests] = useState<DoctorReportRequest[]>(localRequests);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [denyNoteId, setDenyNoteId] = useState<string | null>(null);
  const [denyNote, setDenyNote] = useState("");
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" | "info" } | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "denied">("pending");

  const showToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  };

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchReportRequestsForPatient(patientAbhaId);
      if (data.length > 0) {
        setRequests(data);
      } else if (localRequests.length > 0) {
        setRequests(localRequests);
      }
    } catch {
      // Gracefully fall back to local demo data
      if (localRequests.length > 0) setRequests(localRequests);
    }
    setLoading(false);
  }, [patientAbhaId, localRequests]);

  useEffect(() => {
    loadRequests();
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "jan_health_doctor_report_requests") {
        loadRequests();
      }
    };
    window.addEventListener("storage", handleStorage);
    const interval = setInterval(loadRequests, 4000);
    return () => {
      window.removeEventListener("storage", handleStorage);
      clearInterval(interval);
    };
  }, [loadRequests]);

  const handleApprove = async (req: DoctorReportRequest) => {
    setProcessingId(req.id);
    const ok = await respondToReportRequest(req.id, "approved");
    if (ok) {
      setRequests((prev) =>
        prev.map((r) =>
          r.id === req.id
            ? {
                ...r,
                status: "approved",
                respondedAt: new Date().toLocaleString("en-IN"),
                respondedAtIso: new Date().toISOString(),
              }
            : r
        )
      );
      showToast(
        `✅ Report '${req.reportFileName}' from ${req.doctorName} approved and added to your verified health records.`,
        "success"
      );
    } else {
      showToast("Failed to approve. Please try again.", "error");
    }
    setProcessingId(null);
  };

  const handleDeny = async (req: DoctorReportRequest) => {
    setProcessingId(req.id);
    const ok = await respondToReportRequest(req.id, "denied", denyNote.trim() || undefined);
    if (ok) {
      setRequests((prev) =>
        prev.map((r) =>
          r.id === req.id
            ? {
                ...r,
                status: "denied",
                respondedAt: new Date().toLocaleString("en-IN"),
                respondedAtIso: new Date().toISOString(),
                patientNote: denyNote.trim() || undefined,
              }
            : r
        )
      );
      showToast(
        `Report upload request from ${req.doctorName} has been denied and the doctor has been notified.`,
        "info"
      );
      setDenyNoteId(null);
      setDenyNote("");
    } else {
      showToast("Failed to deny request. Please try again.", "error");
    }
    setProcessingId(null);
  };

  const filteredRequests = requests.filter((r) =>
    filter === "all" ? true : r.status === filter
  );

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  // ── Status indicator helpers ────────────────────────────────────────────
  const statusIcon = (status: DoctorReportRequest["status"]) => {
    if (status === "pending")
      return <Clock className="w-4 h-4 text-amber-500" />;
    if (status === "approved")
      return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
    return <XCircle className="w-4 h-4 text-rose-500" />;
  };

  const statusLabel = (status: DoctorReportRequest["status"]) => {
    if (status === "pending") return "Awaiting Your Response";
    if (status === "approved") return "You Approved";
    return "You Denied";
  };

  const statusColors = (status: DoctorReportRequest["status"]) => {
    if (status === "pending")
      return "bg-amber-50 border-amber-200 text-amber-800";
    if (status === "approved")
      return "bg-emerald-50 border-emerald-200 text-emerald-800";
    return "bg-rose-50 border-rose-200 text-rose-800";
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 text-sm font-medium px-5 py-3 rounded-2xl shadow-xl animate-in slide-in-from-right max-w-sm ${
            toast.type === "success"
              ? "bg-[#0A6640] text-white"
              : toast.type === "error"
              ? "bg-rose-600 text-white"
              : "bg-[#142B21] text-white"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Header card */}
      <div className="bg-white rounded-3xl border border-[#E6EBE8] p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-[#E6F4EA] flex items-center justify-center">
                <Bell className="w-5 h-5 text-[#0A6640]" />
              </div>
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center animate-pulse">
                  {pendingCount}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#142B21]">Doctor Report Upload Requests</h2>
              <p className="text-xs text-[#5C7367]">
                Review and approve or deny reports submitted by your doctors
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={loadRequests}
            disabled={loading}
            className="text-xs h-8 border-[#D5E5DC] text-[#142B21] hover:bg-[#F2F7F4] rounded-xl"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCcw className="w-3.5 h-3.5" />
            )}
            <span className="ml-1">{loading ? "Loading…" : "Refresh"}</span>
          </Button>
        </div>

        {pendingCount > 0 && (
          <div className="mt-3 flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3 rounded-xl">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              You have <strong>{pendingCount}</strong> pending report upload request
              {pendingCount > 1 ? "s" : ""} from your doctor
              {pendingCount > 1 ? "s" : ""}. Review and approve or deny each one below.
              Approved reports will be added to your verified health record immediately.
            </span>
          </div>
        )}

        {/* Filter tabs */}
        <div className="flex items-center gap-1 mt-4 p-1 bg-[#F2F7F4] rounded-xl">
          {(["pending", "approved", "denied", "all"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg capitalize transition-all ${
                filter === f
                  ? "bg-[#0A6640] text-white shadow-xs"
                  : "text-[#5C7367] hover:text-[#142B21]"
              }`}
            >
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              {f !== "all" && (
                <span className="ml-1 opacity-70">
                  ({requests.filter((r) => r.status === f).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Request cards */}
      {loading && requests.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E6EBE8] p-10 flex flex-col items-center gap-3 text-[#9AADA5]">
          <Loader2 className="w-8 h-8 animate-spin text-[#0A6640]" />
          <p className="text-sm font-medium">Loading your pending requests…</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E6EBE8] p-10 flex flex-col items-center gap-3 text-[#9AADA5]">
          <ClipboardList className="w-10 h-10 opacity-30" />
          <p className="text-sm font-semibold">No {filter !== "all" ? filter : ""} requests found.</p>
          {filter !== "all" && (
            <button
              onClick={() => setFilter("all")}
              className="text-xs text-[#0A6640] underline"
            >
              View all requests
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRequests.map((req) => {
            const isExpanded = expandedId === req.id;
            const isProcessing = processingId === req.id;
            const isShowingDenyForm = denyNoteId === req.id;

            return (
              <div
                key={req.id}
                className={`bg-white rounded-2xl border transition-all shadow-xs overflow-hidden ${
                  req.status === "pending"
                    ? "border-amber-200"
                    : req.status === "approved"
                    ? "border-[#A8D5B5]"
                    : "border-rose-200"
                }`}
              >
                {/* Card header */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : req.id)}
                  className="w-full flex items-start justify-between p-4 gap-3 text-left"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#E6F4EA] flex items-center justify-center shrink-0 mt-0.5">
                      <Stethoscope className="w-4.5 h-4.5 text-[#0A6640]" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-[#142B21]">
                        {req.doctorName}
                        <span className="text-[#5C7367] font-normal ml-1.5">
                          · {req.doctorSpecialty}
                        </span>
                      </p>
                      <p className="text-xs text-[#0A6640] font-bold flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#0A6640]" />
                        {req.reportFileName}
                      </p>
                      <p className="text-[11px] text-[#2C4D3B] font-medium">
                        Uploaded for: <strong>{req.patientName || "Rishith S Gowda"}</strong> (ABHA: <span className="font-mono">{req.patientAbhaId || "91-5366-3824-6028"}</span>)
                      </p>
                      <p className="text-[10px] text-[#5C7367]">
                        Category: {req.reportCategory} · Date: {req.reportDate} · Sent: {req.requestedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`flex items-center gap-1 text-[10px] font-semibold border rounded-full px-2.5 py-1 ${statusColors(
                        req.status
                      )}`}
                    >
                      {statusIcon(req.status)}
                      {statusLabel(req.status)}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-[#9AADA5]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#9AADA5]" />
                    )}
                  </div>
                </button>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="px-4 pb-4 space-y-4 border-t border-[#F2F7F4]">
                    {/* Upload explanation banner */}
                    <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-amber-900">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        <span>Doctor Upload Authorization Request</span>
                      </div>
                      <p>
                        <strong>{req.doctorName}</strong> ({req.doctorSpecialty}) has uploaded this diagnostic report (<strong>{req.reportFileName}</strong>) in your name for <strong>{req.patientName || "Rishith S Gowda"}</strong>.
                        Under ABDM data privacy guidelines, this report requires your explicit approval before it is merged into your longitudinal electronic health record.
                      </p>
                    </div>

                    {/* Clinical note */}
                    <div className="bg-[#F7FAF8] rounded-xl p-3 border border-[#E6EBE8] space-y-1">
                      <p className="text-[10px] font-bold text-[#5C7367] uppercase tracking-wider">
                        Doctor's Clinical Note & Findings
                      </p>
                      <p className="text-xs text-[#142B21] leading-relaxed">
                        {req.clinicalNote || "No clinical note provided."}
                      </p>
                    </div>

                    {/* Privacy notice */}
                    <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-800">
                      <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
                      <span>
                        <strong>Your data, your choice.</strong> Approving adds this report to your verified Jan Health record (accessible to consented doctors). Denying rejects the upload — the doctor will be notified but the file will not be saved to your record.
                      </span>
                    </div>

                    {/* Action buttons for pending requests */}
                    {req.status === "pending" && (
                      <div className="space-y-3">
                        {!isShowingDenyForm ? (
                          <div className="flex items-center gap-3">
                            <Button
                              onClick={() => handleApprove(req)}
                              disabled={isProcessing}
                              className="flex-1 bg-[#0A6640] hover:bg-[#085233] text-white font-bold h-10 rounded-xl text-sm"
                            >
                              {isProcessing ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                              ) : (
                                <ShieldCheck className="w-4 h-4 mr-2" />
                              )}
                              Approve & Add to My Records
                            </Button>
                            <Button
                              onClick={() => { setDenyNoteId(req.id); setDenyNote(""); }}
                              disabled={isProcessing}
                              variant="outline"
                              className="flex-1 border-rose-300 text-rose-600 hover:bg-rose-50 font-semibold h-10 rounded-xl text-sm"
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Deny Upload
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-3 bg-rose-50 border border-rose-200 rounded-2xl p-4">
                            <p className="text-xs font-semibold text-rose-700">
                              Optional: Tell the doctor why you are denying this request
                            </p>
                            <textarea
                              value={denyNote}
                              onChange={(e) => setDenyNote(e.target.value)}
                              rows={2}
                              placeholder="e.g. I did not consent to this test. Please discuss during my next appointment."
                              className="w-full bg-white border border-rose-200 rounded-xl px-3 py-2 text-xs text-[#142B21] resize-none focus:outline-none focus:ring-2 focus:ring-rose-400/30"
                            />
                            <div className="flex gap-2">
                              <Button
                                onClick={() => handleDeny(req)}
                                disabled={isProcessing}
                                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold h-9 rounded-xl text-xs"
                              >
                                {isProcessing ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                                ) : null}
                                Confirm Denial
                              </Button>
                              <Button
                                onClick={() => { setDenyNoteId(null); setDenyNote(""); }}
                                variant="outline"
                                disabled={isProcessing}
                                className="flex-1 border-rose-200 text-rose-600 h-9 rounded-xl text-xs"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Response confirmation for resolved requests */}
                    {req.status !== "pending" && (
                      <div
                        className={`flex items-center gap-2 text-xs rounded-xl p-3 ${
                          req.status === "approved"
                            ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                            : "bg-rose-50 border border-rose-200 text-rose-800"
                        }`}
                      >
                        {req.status === "approved" ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0" />
                        )}
                        <span>
                          You{" "}
                          <strong>
                            {req.status === "approved" ? "approved" : "denied"}
                          </strong>{" "}
                          this request on {req.respondedAt || "recently"}.
                          {req.patientNote && ` Note: "${req.patientNote}"`}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Info footer */}
      <div className="flex items-start gap-2 text-[11px] text-[#9AADA5] px-1">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0A6640]" />
        All approvals and denials are permanently logged in your Supabase audit trail and tracked per DPDP Act 2023 consent requirements.
      </div>
    </div>
  );
};
