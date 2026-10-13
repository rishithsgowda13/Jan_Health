"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  Sparkles,
  Share2,
  FileText,
  Calendar,
  ChevronRight,
  ExternalLink,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Info,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const PatientUnderstandShare: React.FC = () => {
  const { patient } = useGlobalState();
  const [summaryMode, setSummaryMode] = useState<"concise" | "detailed">("concise");
  const [language, setLanguage] = useState<string>("English");
  const [userQuestion, setUserQuestion] = useState("");
  const [chatLog, setChatLog] = useState<
    { sender: "user" | "ai"; text: string; sources?: string[]; unverifiedWarning?: boolean }[]
  >([
    {
      sender: "user",
      text: "Why is my LDL high?",
    },
    {
      sender: "ai",
      text: "Records show LDL 138 on 09 Sep, up from 121 in March. Several causes are possible. I cannot tell which from these reports.",
      sources: ["Lipid_scan p1", "LDL 09 Sep"],
      unverifiedWarning: true,
    },
  ]);

  const [shareActive, setShareActive] = useState(true);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuestion.trim()) return;

    const q = userQuestion;
    setUserQuestion("");
    setChatLog((prev) => [
      ...prev,
      { sender: "user", text: q },
      {
        sender: "ai",
        text: `Based on your records, your latest Total Cholesterol is 212 mg/dL and Triglycerides are >400 mg/dL. Fasting state and diet can influence lipid panels. Please discuss repeating this test fasting with your clinician.`,
        sources: ["Lipid_scan p1"],
      },
    ]);
  };

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header matching PDF Page 2 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E6EBE8]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#142B21] tracking-tight">
            Understand, track and share
          </h1>
          <p className="text-xs sm:text-sm text-[#4A6357] mt-0.5">
            Plain-language results, trends and sharing controls
          </p>
        </div>
      </div>

      {statusNotice && (
        <div className="bg-[#E6F4EA] border border-[#A8D5B5] text-[#0A6640] text-xs font-medium px-4 py-2.5 rounded-xl flex items-center justify-between">
          <span>{statusNotice}</span>
          <button onClick={() => setStatusNotice(null)} className="text-[#0A6640] font-bold">
            ×
          </button>
        </div>
      )}

      {/* 2-Column Grid matching PDF Page 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Plain-Language Summary & Ask About This Report (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Card 1: Plain-Language Report Summary */}
          <div className="bg-white rounded-2xl border border-[#E6EBE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3.5">
            <h2 className="text-xs font-bold text-[#5C7367] tracking-wider uppercase">
              Plain-Language Report Summary
            </h2>

            <div className="space-y-2 text-xs text-[#2B3F35] leading-relaxed">
              <p>
                <span className="font-semibold text-[#142B21]">From your report</span> LDL cholesterol was 138 mg/dL. The lab range is below 100.
              </p>
              <p>
                <span className="font-semibold text-[#142B21]">General information</span> LDL is one measure of blood fats. A value above range is not a diagnosis.
              </p>
              <p>
                <span className="font-semibold text-[#142B21]">AI interpretation</span> Diet, medicines and fasting can affect this. Discuss with your doctor.
              </p>
            </div>

            {/* Controls: Concise / Detailed & Language */}
            <div className="flex items-center space-x-2 pt-2">
              <div className="inline-flex rounded-lg bg-[#F2F7F4] p-0.5 border border-[#D9E5DE]">
                <button
                  onClick={() => setSummaryMode("concise")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    summaryMode === "concise"
                      ? "bg-white text-[#0A6640] shadow-xs"
                      : "text-[#5C7367] hover:text-[#142B21]"
                  }`}
                >
                  Concise
                </button>
                <button
                  onClick={() => setSummaryMode("detailed")}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    summaryMode === "detailed"
                      ? "bg-white text-[#0A6640] shadow-xs"
                      : "text-[#5C7367] hover:text-[#142B21]"
                  }`}
                >
                  Detailed
                </button>
              </div>

              <span className="text-xs text-[#5C7367] px-2">Language: English</span>
            </div>
          </div>

          {/* Card 2: Ask About This Report */}
          <div className="bg-white rounded-2xl border border-[#E6EBE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
            <h2 className="text-xs font-bold text-[#5C7367] tracking-wider uppercase">
              Ask About This Report
            </h2>

            {/* Chat conversation area */}
            <div className="space-y-3">
              {chatLog.map((msg, i) => (
                <div key={i} className="space-y-1.5">
                  <div
                    className={`text-xs p-3 rounded-xl leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-[#F2F7F4] text-[#142B21] font-medium"
                        : "bg-[#F7FAF8] text-[#2B3F35] border border-[#E6EBE8]"
                    }`}
                  >
                    <p>{msg.text}</p>

                    {/* Source pills matching Page 2 */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2 pt-2 border-t border-[#E6EBE8]">
                        {msg.sources.map((s, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center text-[10px] font-semibold text-[#0A6640] bg-[#E6F4EA] px-2 py-0.5 rounded-md"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Warning pill */}
                    {msg.unverifiedWarning && (
                      <div className="text-[10px] text-[#C05621] mt-1 font-medium">
                        Based on 1 unverified value
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Question Input */}
            <form onSubmit={handleAskQuestion} className="space-y-2">
              <div className="relative">
                <input
                  type="text"
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  placeholder="Ask a question. Urgent symptoms? Call emergency services."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#D9E5DE] bg-white placeholder-[#889B91] text-[#142B21] focus:outline-none focus:ring-1 focus:ring-[#0A6640] focus:border-[#0A6640]"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#5C7367] px-1">
                <span>Record-grounded answer.</span>
                <button
                  type="button"
                  onClick={() => showNotice("Feedback logged for medical AI refinement.")}
                  className="hover:underline text-[#0A6640]"
                >
                  Report an incorrect answer
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Longitudinal Trend, Forecast, Prep & Share (6 cols) */}
        <div className="lg:col-span-6 space-y-5">
          {/* Card 3: LDL Trend · Mar to Sep */}
          <div className="bg-white rounded-2xl border border-[#E6EBE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-[#142B21] tracking-wider uppercase">
                LDL Trend · Mar to Sep
              </h2>
              <span className="text-xs font-bold text-[#C53030] bg-[#FDE8E8] px-2 py-0.5 rounded-md">
                +17 mg/dL · +14%
              </span>
            </div>

            {/* Sparkline / Trend SVG matching Page 2 */}
            <div className="bg-[#F7FAF8] rounded-xl p-4 border border-[#E6EBE8]">
              <div className="relative h-24 w-full flex items-end">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 80">
                  {/* Reference green zone under 100 */}
                  <rect x="0" y="55" width="300" height="25" fill="#E6F4EA" opacity="0.6" />
                  <line x1="0" y1="55" x2="300" y2="55" stroke="#A8D5B5" strokeDasharray="3 3" />

                  {/* Observed solid line: 121 in Mar to 138 in Sep */}
                  <path
                    d="M 20 45 L 90 40 L 160 32 L 230 20"
                    fill="none"
                    stroke="#0A6640"
                    strokeWidth="2.5"
                  />
                  {/* Forecast dashed line */}
                  <path
                    d="M 230 20 L 290 12"
                    fill="none"
                    stroke="#0A6640"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />

                  {/* Data points */}
                  <circle cx="20" cy="45" r="3.5" fill="#0A6640" />
                  <circle cx="90" cy="40" r="3.5" fill="#0A6640" />
                  <circle cx="160" cy="32" r="3.5" fill="#0A6640" />
                  <circle cx="230" cy="20" r="4.5" fill="#0A6640" />
                  <circle cx="290" cy="12" r="3.5" fill="#A8D5B5" />
                </svg>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#5C7367] mt-2 pt-2 border-t border-[#E6EBE8]">
                <span>Mar: 121 mg/dL</span>
                <span className="font-semibold text-[#0A6640]">Lab range (Lab A): under 100</span>
                <span>Sep: 138 mg/dL</span>
              </div>
            </div>

            {/* Trend Footnotes matching Page 2 */}
            <p className="text-[10px] text-[#5C7367] leading-relaxed">
              Unit conversion applied original mmol/L kept · Gap: Apr to Jul · dashed = forecast, not observed
            </p>
          </div>

          {/* Card 4: Forecast Card */}
          <div className="bg-white rounded-2xl border border-[#E6EBE8] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-1.5 text-xs">
            <h3 className="font-bold text-[#5C7367] uppercase text-[11px] tracking-wider">
              Forecast
            </h3>
            <p className="text-[#3A4F44]">
              HbA1c next test: [range] · uses [n] results over [period]. Uncertainty shown.
            </p>
            <p className="text-[#8C5D00] font-medium bg-[#FFF8E6] p-2 rounded-lg">
              LDL: Not enough data to forecast
            </p>
          </div>

          {/* Card 5: Prepare for Appointment · 20 Oct */}
          <div className="bg-white rounded-2xl border border-[#E6EBE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3">
            <h3 className="font-bold text-[#142B21] text-xs uppercase tracking-wider">
              Prepare for Appointment · 20 Oct
            </h3>
            <div className="space-y-1.5 text-xs text-[#3A4F44]">
              <p>
                <span className="font-semibold text-[#142B21]">Changes since last visit:</span> LDL up, HbA1c down
              </p>
              <p>
                <span className="font-semibold text-[#142B21]">Questions:</span> Should I repeat the lipid test fasting?
              </p>
              <p>
                <span className="font-semibold text-[#8C5D00]">Missing:</span> family history
              </p>
            </div>
            <div className="flex items-center space-x-2 pt-1">
              <Button
                onClick={() => showNotice("Consultation briefing PDF generated and exported.")}
                className="bg-[#0A6640] hover:bg-[#085233] text-white font-semibold text-xs h-8 px-3 rounded-xl"
              >
                Export summary
              </Button>
              <Button
                variant="outline"
                onClick={() => showNotice("Document selection modal opened.")}
                className="bg-white border-[#D9E5DE] text-[#142B21] font-semibold text-xs h-8 px-3 rounded-xl hover:bg-[#F2F7F4]"
              >
                Choose documents
              </Button>
            </div>
          </div>

          {/* Card 6: Share with Dr. Rao */}
          <div className="bg-white rounded-2xl border border-[#E6EBE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-2.5">
            <h3 className="font-bold text-[#142B21] text-xs uppercase tracking-wider">
              Share with Dr. Rao
            </h3>
            <p className="text-xs text-[#3A4F44]">
              Scope: 3 reports · Purpose: consultation · Expires 20 Nov
            </p>
            <div className="flex items-center justify-between text-xs pt-1">
              <div className="flex items-center space-x-2">
                {shareActive ? (
                  <span className="text-[11px] font-bold text-[#0A6640] bg-[#E6F4EA] px-2 py-0.5 rounded-full">
                    Active
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-[#9B1C1C] bg-[#FDE8E8] px-2 py-0.5 rounded-full">
                    Revoked
                  </span>
                )}
                <button
                  onClick={() => {
                    setShareActive(!shareActive);
                    showNotice(shareActive ? "Access revoked for Dr. Rao" : "Access renewed for Dr. Rao");
                  }}
                  className="text-xs font-semibold text-[#C53030] hover:underline"
                >
                  {shareActive ? "Revoke" : "Restore"}
                </button>
              </div>
              <span className="text-[11px] text-[#5C7367]">
                Viewed by Dr. Rao 14 Oct 09:10
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="text-[11px] text-[#5C7367] pt-2">
        Sample data for design purposes. Bracketed values are placeholders.
      </div>
    </div>
  );
};
