"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  Calendar,
  Clock,
  CheckSquare,
  Square,
  Pill,
  Share2,
  Lock,
  QrCode,
  FileText,
  Printer,
  Sparkles,
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const AppointmentPrepAndReminders: React.FC = () => {
  const { patient } = useGlobalState();
  const [shareActive, setShareActive] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);

  // Interactive Checklist of Questions for Dr. Evelyn Sterling
  const [questions, setQuestions] = useState([
    { id: 1, text: "Should we repeat the serum potassium test in 2 weeks?", checked: true },
    { id: 2, text: "Does Telmisartan 40mg contribute to my mild creatinine increase?", checked: true },
    { id: 3, text: "Are there specific dietary potassium restrictions I should observe?", checked: false },
    { id: 4, text: "Is my cardiovascular risk profile stable based on rising HDL (52 mg/dL)?", checked: false },
  ]);

  const toggleQuestion = (id: number) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, checked: !q.checked } : q))
    );
  };

  const handlePrintSummary = () => {
    window.print();
  };

  const upcomingApt = patient.appointments[0];

  return (
    <div className="space-y-6">
      {/* Top Banner: Pre-Appointment Briefing Summary */}
      <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Pre-Appointment Health Summary for Dr. Evelyn Sterling
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Friday, Dec 27, 2024 at 8:20 AM EST · Sunrise Haven Medical Center
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={handlePrintSummary}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5" />
            Print Summary Sheet
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowShareModal(true)}
            className="border-emerald-200 text-emerald-800 bg-emerald-50/50 hover:bg-emerald-100 text-xs"
          >
            <Share2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
            Consent Share ({shareActive ? "Active" : "Revoked"})
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Significant Recent Changes & Doctor Questions (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Significant Recent Biomarker Changes Card */}
          <Card className="border-emerald-100 bg-white">
            <CardHeader className="p-4 pb-2 border-b-0">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Significant Health & Laboratory Changes Since Last Visit
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 space-y-3 text-xs">
              <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-100 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-bold text-emerald-900">Potassium & Creatinine Shift</span>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Potassium rose from 5.2 to 5.7 mmol/L. Creatinine rose from 1.3 to 1.6 mg/dL.
                    </p>
                  </div>
                  <Badge variant="warning" className="text-[10px]">
                    Requires Review
                  </Badge>
                </div>
              </div>

              <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-100 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-bold text-emerald-900">Cardiovascular Lipid Optimization</span>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Total Cholesterol decreased to 178 mg/dL. HDL rose to 52 mg/dL. Blood pressure stable at 116/66 mmHg.
                    </p>
                  </div>
                  <Badge variant="brand" className="text-[10px]">
                    Favorable Trend
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Interactive Checklist of Questions for Clinician */}
          <Card className="border-emerald-100 bg-white">
            <CardHeader className="p-4 pb-2 border-b-0">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-emerald-600" />
                Prepared Questions Checklist for Your Visit
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 space-y-2.5">
              {questions.map((q) => (
                <div
                  key={q.id}
                  onClick={() => toggleQuestion(q.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-center space-x-3 text-xs ${
                    q.checked
                      ? "bg-emerald-50/60 border-emerald-200 text-slate-900 font-semibold"
                      : "bg-slate-50/50 border-slate-200/80 text-slate-600"
                  }`}
                >
                  <button className="text-emerald-700 shrink-0">
                    {q.checked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                  <span className="flex-1">{q.text}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Medications & Follow-up Reminders (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active Medications List */}
          <Card className="border-emerald-100 bg-white">
            <CardHeader className="p-4 pb-2 border-b-0">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Pill className="w-4 h-4 text-emerald-600" />
                Active Prescribed Regimen
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 space-y-3">
              {patient.prescriptions[0]?.medicines.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{m.name}</span>
                    <Badge variant="brand" className="text-[10px]">
                      {m.dosage}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-emerald-800 font-medium">⏰ {m.frequency}</p>
                  <p className="text-[11px] text-slate-500">{m.instructions}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Test Reminders & Follow-ups */}
          <Card className="border-emerald-100 bg-white">
            <CardHeader className="p-4 pb-2 border-b-0">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-600" />
                Recommended Surveillance Reminders
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-1 space-y-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800">Repeat Serum Potassium</span>
                  <span className="text-[10px] text-slate-500 block">Due: Jan 15, 2025</span>
                </div>
                <Badge variant="brand" className="text-[10px]">
                  Scheduled
                </Badge>
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800">Routine Ambulatory BP Log</span>
                  <span className="text-[10px] text-slate-500 block">Weekly morning check</span>
                </div>
                <Badge variant="brand" className="text-[10px]">
                  Ongoing
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Consent-Based Sharing Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-emerald-100 text-center">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <QrCode className="w-6 h-6" />
            </div>

            <h3 className="font-bold text-slate-900 text-base">
              Explicit Doctor Consent & Record Token
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Grants temporary read-only access to your selected lab history for Dr. Evelyn Sterling.
            </p>

            <div className="my-4 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
              <div className="font-mono text-xs font-bold text-emerald-900">
                TOKEN: ABDM-CONSENT-2024-DR-EVELYN-STERLING
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Status: {shareActive ? "Active (Expires in 24 hours)" : "Revoked by Patient"}
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                variant={shareActive ? "destructive" : "default"}
                size="sm"
                onClick={() => setShareActive(!shareActive)}
                className="flex-1 text-xs"
              >
                {shareActive ? "Revoke Access Now" : "Re-Authorize Access"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowShareModal(false)}
                className="text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
