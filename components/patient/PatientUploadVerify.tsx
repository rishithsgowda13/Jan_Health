"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  UploadCloud,
  Camera,
  CheckCircle2,
  AlertCircle,
  Clock,
  Lock,
  Copy,
  ChevronRight,
  Sparkles,
  FileText,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ExtractedRow {
  printedName: string;
  normalizedName?: string;
  result: string;
  unit: string;
  labRange: string;
  flag?: string;
  status: "Extracted" | "Patient-confirmed" | "Unresolved";
  ocrConfidence?: "high" | "low";
}

export const PatientUploadVerify: React.FC<{ onGoToTrends?: () => void }> = ({ onGoToTrends }) => {
  const { uploadedReports, addUploadedReport, correctExtractedValue } = useGlobalState();
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(2);
  const [selectedFileForVerify, setSelectedFileForVerify] = useState<string>("LIPID_SCAN.JPG");

  // Editable row state for the verify table
  const [rows, setRows] = useState<ExtractedRow[]>([
    {
      printedName: "Total Cholesterol",
      normalizedName: "Total Cholesterol (LOINC 2093-3)",
      result: "212",
      unit: "mg/dL",
      labRange: "< 200",
      flag: "H",
      status: "Extracted",
      ocrConfidence: "high",
    },
    {
      printedName: "LDL Chol.",
      normalizedName: "LDL Cholesterol (LOINC 13457-7)",
      result: "138",
      unit: "mg/dL",
      labRange: "< 100",
      flag: "H",
      status: "Patient-confirmed",
      ocrConfidence: "high",
    },
    {
      printedName: "HDL",
      normalizedName: "HDL Cholesterol (LOINC 2085-9)",
      result: "4?",
      unit: "mg/dL",
      labRange: "not printed",
      flag: "-",
      status: "Unresolved",
      ocrConfidence: "low",
    },
    {
      printedName: "Triglycerides",
      normalizedName: "Triglycerides (LOINC 2571-8)",
      result: "> 400",
      unit: "mg/dL",
      labRange: "< 150",
      flag: "H",
      status: "Extracted",
      ocrConfidence: "high",
    },
  ]);

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleConfirmRow = (idx: number) => {
    setRows((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, status: "Patient-confirmed" } : r))
    );
    showNotice("Value confirmed into your verified personal record.");
  };

  const handleStartEdit = (idx: number) => {
    setEditingIndex(idx);
    setEditValue(rows[idx].result.replace("?", ""));
  };

  const handleSaveEdit = (idx: number) => {
    setRows((prev) =>
      prev.map((r, i) =>
        i === idx
          ? {
              ...r,
              result: editValue,
              status: "Patient-confirmed",
              ocrConfidence: "high",
            }
          : r
      )
    );
    setEditingIndex(null);
    showNotice(`Updated ${rows[idx].printedName} to ${editValue} mg/dL`);
  };

  const showNotice = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E6EBE8]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#142B21] tracking-tight">
            Upload and verify reports
          </h1>
          <p className="text-xs sm:text-sm text-[#4A6357] mt-0.5">
            Add reports, check what was read, confirm the details
          </p>
        </div>

        {/* Wizard Step Pill */}
        <div className="flex items-center space-x-2">
          <div className="inline-flex items-center bg-[#F2F7F4] p-1 rounded-full border border-[#D9E5DE] text-xs font-semibold">
            <span
              onClick={() => setActiveStep(1)}
              className={`cursor-pointer px-3 py-1 rounded-full transition-colors ${
                activeStep === 1
                  ? "bg-[#0A6640] text-white shadow-xs"
                  : "text-[#4A6357] hover:text-[#142B21]"
              }`}
            >
              1 Upload
            </span>
            <span
              onClick={() => setActiveStep(2)}
              className={`cursor-pointer px-3 py-1 rounded-full transition-colors ${
                activeStep === 2
                  ? "bg-[#0A6640] text-white shadow-xs"
                  : "text-[#4A6357] hover:text-[#142B21]"
              }`}
            >
              2 Verify
            </span>
            <span
              onClick={() => {
                setActiveStep(3);
                if (onGoToTrends) onGoToTrends();
              }}
              className={`cursor-pointer px-3 py-1 rounded-full transition-colors ${
                activeStep === 3
                  ? "bg-[#0A6640] text-white shadow-xs"
                  : "text-[#4A6357] hover:text-[#142B21]"
              }`}
            >
              3 Understand
            </span>
          </div>
          <span className="text-xs text-[#4A6357] hidden md:inline">
            Next: confirm 1 unresolved value, then get your explanation
          </span>
        </div>
      </div>

      {successToast && (
        <div className="bg-[#E6F4EA] border border-[#A8D5B5] text-[#0A6640] text-xs font-medium px-4 py-2.5 rounded-xl flex items-center justify-between animate-in fade-in">
          <span>{successToast}</span>
          <button onClick={() => setSuccessToast(null)} className="text-[#0A6640] font-bold">
            ×
          </button>
        </div>
      )}

      {/* Main 2-Column Workspace matching Page 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Dropzone & Upload Status (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Dashed Dropzone */}
          <div className="border-2 border-dashed border-[#A8D5B5] bg-[#F7FAF8] hover:bg-[#EEF6F1] rounded-2xl p-6 text-center transition-colors">
            <p className="text-sm font-bold text-[#142B21]">Drop reports here</p>
            <p className="text-xs text-[#5C7367] mt-1">
              PDF, JPG, PNG · multipage · up to 25 MB
            </p>
            <div className="flex items-center justify-center gap-2.5 mt-4">
              <Button
                size="sm"
                className="bg-[#0A6640] hover:bg-[#085233] text-white font-semibold text-xs px-4 rounded-xl h-9"
              >
                Choose files
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="bg-white border-[#D9E5DE] text-[#142B21] font-semibold text-xs px-3 rounded-xl h-9 hover:bg-[#F2F7F4]"
              >
                <Camera className="w-3.5 h-3.5 mr-1.5 text-[#0A6640]" />
                Use camera
              </Button>
            </div>
          </div>

          {/* Upload Status Card */}
          <div className="bg-white rounded-2xl border border-[#E6EBE8] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3">
            <h3 className="text-xs font-bold text-[#5C7367] tracking-wider uppercase">
              Upload Status
            </h3>

            <div className="space-y-2 text-xs">
              {/* Item 1 */}
              <div className="flex items-center justify-between py-1.5 border-b border-[#F2F7F4]">
                <span className="font-semibold text-[#142B21]">CBC_Sep.pdf</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E6F4EA] text-[#0A6640]">
                  Completed
                </span>
              </div>

              {/* Item 2 - Active */}
              <div
                onClick={() => setSelectedFileForVerify("LIPID_SCAN.JPG")}
                className="flex items-center justify-between py-1.5 border-b border-[#F2F7F4] cursor-pointer bg-[#FFF8E6] -mx-2 px-2 rounded-lg"
              >
                <span className="font-bold text-[#142B21]">Lipid_scan.jpg</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFE7A8] text-[#8C5D00]">
                  Needs review
                </span>
              </div>

              {/* Item 3 */}
              <div className="flex items-center justify-between py-1.5 border-b border-[#F2F7F4]">
                <span className="text-[#3A4F44]">Thyroid.pdf</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#EBF3FE] text-[#1B57A6]">
                  Processing 60%
                </span>
              </div>

              {/* Item 4 */}
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[#3A4F44]">Report_old.pdf</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FDE8E8] text-[#9B1C1C]">
                  Failed
                </span>
              </div>
            </div>

            {/* Warning Callout 1: Password protected */}
            <div className="bg-[#FFF4E5] border border-[#FCD9BD] p-3 rounded-xl text-xs text-[#7A3E00] space-y-1 mt-3">
              <div className="flex items-center justify-between font-semibold">
                <span>Report_old.pdf is password protected. Remove the password and retry.</span>
                <button className="text-[#0A6640] hover:underline font-bold text-xs shrink-0 ml-2">
                  Retry
                </button>
              </div>
            </div>

            {/* Warning Callout 2: Duplicate */}
            <div className="bg-[#FFF8E6] border border-[#FFE7A8] p-2.5 rounded-xl text-xs text-[#7A5500]">
              <span className="font-semibold">Possible duplicate</span> of CBC_Aug.pdf
            </div>

            {/* Warning Callout 3: Name Mismatch */}
            <div className="bg-[#FFF8E6] border border-[#FFE7A8] p-2.5 rounded-xl text-xs text-[#7A5500]">
              Name on report differs from your profile. Check it is your report before submitting.
            </div>
          </div>
        </div>

        {/* Right Column: Verify Results & Interactive OCR Source Region (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6EBE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6EBE8]">
            <div>
              <h2 className="text-xs font-bold text-[#142B21] tracking-wider uppercase">
                Verify Results · {selectedFileForVerify} · Collected 09 Sep
              </h2>
              <p className="text-[11px] text-[#5C7367]">Uploaded 14 Oct</p>
            </div>
            <Badge variant="outline" className="text-[11px] border-[#A8D5B5] text-[#0A6640] bg-[#F2F7F4]">
              4 parameters detected
            </Badge>
          </div>

          {/* Interactive OCR Source Document Preview Box */}
          <div className="bg-[#EBF2EE] border border-[#D1DFD7] rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-3 w-full sm:w-auto">
              {/* Highlight Region SVG */}
              <div className="relative w-28 h-12 bg-white rounded border border-[#A8D5B5] p-1 flex items-center justify-center overflow-hidden">
                <div className="w-20 h-4 border-2 border-[#0A6640] bg-[#0A6640]/10 rounded-xs flex items-center justify-center text-[9px] font-mono text-[#0A6640] font-bold">
                  [HDL: 4?]
                </div>
              </div>
              <div>
                <span className="font-bold text-[#142B21] block">Page 1 · source region</span>
                <span className="text-[11px] text-[#5C7367]">
                  Scanned text snippet mapped to current cursor position
                </span>
              </div>
            </div>
            <span className="text-[11px] font-medium text-[#0A6640] bg-white px-2 py-1 rounded border border-[#D1DFD7]">
              Magnified 120%
            </span>
          </div>

          {/* Extracted Data Table matching Page 1 */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E6EBE8] text-[#5C7367] font-semibold text-[11px]">
                  <th className="py-2.5 px-2">Printed name</th>
                  <th className="py-2.5 px-2">Result</th>
                  <th className="py-2.5 px-2">Unit</th>
                  <th className="py-2.5 px-2">Lab range</th>
                  <th className="py-2.5 px-2">Flag</th>
                  <th className="py-2.5 px-2">Status</th>
                  <th className="py-2.5 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F7F4]">
                {rows.map((row, idx) => {
                  const isUnresolved = row.status === "Unresolved";
                  const isConfirmed = row.status === "Patient-confirmed";
                  const isHigh = row.flag === "H";

                  return (
                    <tr
                      key={row.printedName}
                      className={
                        isUnresolved
                          ? "bg-[#FFFBF0] hover:bg-[#FFF8E6]"
                          : "hover:bg-[#F9FCFA]"
                      }
                    >
                      <td className="py-3 px-2 font-semibold text-[#142B21]">
                        <div>{row.printedName}</div>
                        {row.normalizedName && (
                          <div className="text-[10px] text-[#5C7367] font-normal">
                            {row.normalizedName}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-2 font-mono font-bold text-[#142B21]">
                        {editingIndex === idx ? (
                          <div className="flex items-center space-x-1">
                            <input
                              type="text"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-16 px-1.5 py-0.5 border border-[#0A6640] rounded text-xs"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveEdit(idx)}
                              className="text-[10px] bg-[#0A6640] text-white px-1.5 py-0.5 rounded font-bold"
                            >
                              ✓
                            </button>
                          </div>
                        ) : (
                          <span
                            className={
                              isUnresolved ? "text-[#C05621] underline decoration-dotted" : ""
                            }
                          >
                            {row.result}
                          </span>
                        )}
                        {row.ocrConfidence === "low" && (
                          <span className="block text-[10px] text-[#C05621] font-sans font-normal">
                            (low OCR confidence)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-[#4A6357]">{row.unit}</td>
                      <td className="py-3 px-2 text-[#4A6357]">{row.labRange}</td>
                      <td className="py-3 px-2">
                        {isHigh ? (
                          <span className="font-bold text-[#C53030]">H</span>
                        ) : (
                          <span className="text-[#888]">-</span>
                        )}
                      </td>
                      <td className="py-3 px-2">
                        {isConfirmed && (
                          <span className="inline-flex items-center text-[10px] font-bold text-[#0A6640] bg-[#E6F4EA] px-2 py-0.5 rounded-full">
                            Patient-confirmed
                          </span>
                        )}
                        {row.status === "Extracted" && (
                          <span className="inline-flex items-center text-[10px] font-semibold text-[#1B57A6] bg-[#EBF3FE] px-2 py-0.5 rounded-full">
                            Extracted
                          </span>
                        )}
                        {isUnresolved && (
                          <span className="inline-flex items-center text-[10px] font-bold text-[#9C4221] bg-[#FEEBC8] px-2 py-0.5 rounded-full">
                            Unresolved
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-right">
                        {isConfirmed ? (
                          <button
                            onClick={() => handleStartEdit(idx)}
                            className="text-[11px] text-[#5C7367] hover:text-[#142B21] underline"
                          >
                            Edit
                          </button>
                        ) : (
                          <div className="flex items-center justify-end space-x-1">
                            <button
                              onClick={() => handleConfirmRow(idx)}
                              className="text-[11px] font-bold text-[#0A6640] hover:bg-[#E6F4EA] px-2 py-1 rounded"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => handleStartEdit(idx)}
                              className="text-[11px] text-[#5C7367] hover:text-[#142B21] px-1 py-1"
                            >
                              Fix
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Legal / Clinical Transparency Notice matching PDF */}
          <div className="bg-[#F7FAF8] border border-[#D9E5DE] rounded-xl p-3 text-[11px] text-[#4A6357] leading-relaxed">
            Normalized name shown separately: <span className="font-semibold text-[#142B21]">LDL Cholesterol (LOINC)</span>. Missing ranges are never guessed. Your corrections stay separate from lab values.
          </div>

          {/* Action Button Bar matching Page 1 */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button
              onClick={() => {
                setRows((prev) =>
                  prev.map((r) => ({ ...r, status: "Patient-confirmed" }))
                );
                showNotice("All reviewed fields marked as patient confirmed.");
              }}
              className="bg-[#0A6640] hover:bg-[#085233] text-white font-semibold text-xs px-3.5 h-9 rounded-xl"
            >
              Confirm reviewed fields
            </Button>
            <Button
              variant="outline"
              onClick={() => handleStartEdit(2)}
              className="bg-white border-[#D9E5DE] text-[#142B21] font-semibold text-xs px-3 h-9 rounded-xl hover:bg-[#F2F7F4]"
            >
              Correct a value
            </Button>
            <Button
              variant="outline"
              onClick={() => showNotice("Report extraction error logged for engineering audit.")}
              className="bg-white border-[#D9E5DE] text-[#142B21] font-semibold text-xs px-3 h-9 rounded-xl hover:bg-[#F2F7F4]"
            >
              Report extraction error
            </Button>
            <Button
              variant="outline"
              onClick={() => showNotice("Flag sent to Dr. Rao's clinical review queue.")}
              className="bg-white border-[#D9E5DE] text-[#0A6640] font-semibold text-xs px-3 h-9 rounded-xl hover:bg-[#E6F4EA]"
            >
              Ask a clinician to review
            </Button>
          </div>
        </div>
      </div>

      <div className="text-[11px] text-[#5C7367] pt-2">
        Sample data for design purposes. Bracketed values are placeholders.
      </div>
    </div>
  );
};
