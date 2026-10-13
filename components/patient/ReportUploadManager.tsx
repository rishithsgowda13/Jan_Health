"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import { UploadedReportItem } from "@/mockDatabase";
import {
  UploadCloud,
  FileText,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Trash2,
  Edit3,
  Eye,
  Filter,
  Search,
  Sparkles,
  Shield,
  Layers,
  History,
  X,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const ReportUploadManager: React.FC = () => {
  const {
    uploadedReports,
    addUploadedReport,
    correctExtractedValue,
    deleteReport,
  } = useGlobalState();

  const [dragActive, setDragActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [searchFilter, setSearchFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  // Correction Modal State
  const [editingReport, setEditingReport] = useState<UploadedReportItem | null>(null);
  const [editingTestName, setEditingTestName] = useState("");
  const [correctedValue, setCorrectedValue] = useState("");

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleProcessFile(e.target.files[0]);
    }
  };

  const handleProcessFile = (file: File) => {
    setSelectedFile(file);
    setIsProcessing(true);
    setUploadProgress(15);

    // Simulate multi-stage extraction pipeline
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          finishProcessing(file);
          return 100;
        }
        return prev + 25;
      });
    }, 300);
  };

  const finishProcessing = (file: File) => {
    setIsProcessing(false);

    // Mock extracted report with flagged fields and provenance data
    const newReport: UploadedReportItem = {
      id: `rep-${Date.now()}`,
      fileName: file.name,
      fileType: file.name.endsWith(".pdf") ? "pdf" : "jpg",
      uploadDate: "Just now",
      reportDate: "Today",
      labName: "City Care Clinical Laboratory & Pathology",
      category: "Biochemistry",
      status: "Flagged For Review",
      isDuplicate: false,
      rawExtractedData: [
        {
          testName: "Fasting Blood Glucose",
          originalPrintedValue: "92",
          confirmedValue: "92",
          unit: "mg/dL",
          referenceRange: "70 - 100",
          isFlaggedUnclear: false,
        },
        {
          testName: "Serum Potassium",
          originalPrintedValue: "5.6",
          confirmedValue: "5.6",
          unit: "mmol/L",
          referenceRange: "3.4 - 5.1",
          isFlaggedUnclear: true, // Flagged for patient confirmation
        },
        {
          testName: "HbA1c Glycated Hemoglobin",
          originalPrintedValue: "5.4",
          confirmedValue: "5.4",
          unit: "%",
          referenceRange: "< 5.7",
          isFlaggedUnclear: false,
        },
      ],
      aiSummary:
        "Report extracted with high optical fidelity. Fasting glucose and HbA1c are within healthy parameters. Potassium is slightly elevated and flagged for verification against the printed lab document.",
      suggestedDoctorQuestions: [
        "Is this potassium reading consistent with my prior tests?",
        "Do I need any dietary restriction on citrus or bananas?",
      ],
    };

    addUploadedReport(newReport);
    setSelectedFile(null);
  };

  const handleSaveCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReport && editingTestName && correctedValue) {
      correctExtractedValue(editingReport.id, editingTestName, correctedValue);
      setEditingReport(null);
    }
  };

  const filteredReports = uploadedReports.filter((r) => {
    const matchesSearch =
      r.fileName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      r.labName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      r.rawExtractedData.some((d) => d.testName.toLowerCase().includes(searchFilter.toLowerCase()));

    const matchesCategory = categoryFilter === "All" || r.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Upload Zone (Drag & Drop or File Picker) */}
      <Card className="border-emerald-100 bg-white">
        <CardContent className="p-6">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
              dragActive
                ? "border-emerald-500 bg-emerald-50/70"
                : "border-emerald-200 bg-slate-50/40 hover:bg-emerald-50/30"
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 shadow-xs">
              <UploadCloud className="w-7 h-7" />
            </div>

            <h3 className="text-base font-bold text-slate-900">
              Upload Medical Diagnostic Reports
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Drag & drop PDF reports, scans, or images (JPG, PNG). Supports Blood Tests, CBC, Lipid Panels, Liver & Kidney Function Tests, and Thyroid Panels.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".pdf,image/png,image/jpeg"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <span className="inline-flex items-center px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs">
                  Choose File from Device
                </span>
              </label>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const demoFile = new File(["dummy"], "Metropolis_CBC_BloodCount_Oct2024.pdf", {
                    type: "application/pdf",
                  });
                  handleProcessFile(demoFile);
                }}
                className="text-xs border-emerald-300 text-emerald-800 hover:bg-emerald-50"
              >
                Simulate Demo Lab Report
              </Button>
            </div>

            {/* Processing Progress Bar */}
            {isProcessing && (
              <div className="mt-6 max-w-sm mx-auto space-y-2 animate-in fade-in">
                <div className="flex justify-between text-xs font-semibold text-emerald-900">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                    AI Optical Extraction in Progress...
                  </span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-emerald-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500">
                  Verifying laboratory reference ranges, duplicate hashes, and biomarker units
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Uploaded Reports Organization & Correction List */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-600" />
              Organized Reports & Extraction History
            </h2>
            <p className="text-xs text-slate-500">
              Original scanned values preserved with full audit trail of patient corrections
            </p>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center space-x-2">
            <div className="relative">
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search reports or lab..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-emerald-200 text-xs w-48 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-emerald-200 text-xs text-slate-700 bg-white"
            >
              <option value="All">All Categories</option>
              <option value="Biochemistry">Biochemistry</option>
              <option value="Hematology">Hematology</option>
              <option value="Pathology">Pathology</option>
            </select>
          </div>
        </div>

        {/* Reports List */}
        <div className="space-y-4">
          {filteredReports.map((report) => (
            <Card key={report.id} className="border-emerald-100 bg-white shadow-xs">
              <CardHeader className="p-4 pb-2 border-b-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-slate-900 text-sm">{report.fileName}</h4>
                        <Badge
                          variant={report.status === "Processed" ? "brand" : "warning"}
                          className="text-[10px]"
                        >
                          {report.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        {report.labName} · Report Date: {report.reportDate} · Uploaded: {report.uploadDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => alert(`Opening original file preview for ${report.fileName}`)}
                      className="text-xs h-7 px-2.5 border-slate-200 text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Original File
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteReport(report.id)}
                      className="text-xs h-7 px-2 text-rose-600 hover:bg-rose-50"
                      title="Delete report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-4 pt-2 space-y-3">
                {/* AI Plain-Language Report Summary (Section C) */}
                <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-100 text-xs">
                  <div className="flex items-center space-x-1.5 text-emerald-900 font-bold mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>AI Medical Understanding Summary</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{report.aiSummary}</p>
                </div>

                {/* Extracted Biomarkers Table with Edit & Provenance */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-emerald-100 text-slate-500 font-semibold">
                        <th className="py-2">Test Name</th>
                        <th className="py-2">Extracted Value</th>
                        <th className="py-2">Reference Range</th>
                        <th className="py-2">Status / Flag</th>
                        <th className="py-2 text-right">Data Provenance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-50">
                      {report.rawExtractedData.map((data, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="py-2 font-bold text-slate-800">{data.testName}</td>
                          <td className="py-2">
                            <span className="font-extrabold text-slate-900">
                              {data.confirmedValue} {data.unit}
                            </span>
                            {data.userCorrection && (
                              <span className="block text-[10px] text-amber-700">
                                (Corrected from {data.userCorrection.original})
                              </span>
                            )}
                          </td>
                          <td className="py-2 text-slate-600">{data.referenceRange}</td>
                          <td className="py-2">
                            {data.isFlaggedUnclear ? (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded text-[10px]">
                                <AlertTriangle className="w-3 h-3" /> Flagged for check
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                <CheckCircle2 className="w-3 h-3" /> Verified
                              </span>
                            )}
                          </td>
                          <td className="py-2 text-right">
                            <button
                              onClick={() => {
                                setEditingReport(report);
                                setEditingTestName(data.testName);
                                setCorrectedValue(data.confirmedValue);
                              }}
                              className="text-[11px] text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center gap-1 hover:underline"
                            >
                              <Edit3 className="w-3 h-3" />
                              Correct Value
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Section B: Correction & Provenance Modal */}
      {editingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-emerald-100">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-emerald-600" />
                Correct Extracted Biomarker
              </h3>
              <button
                onClick={() => setEditingReport(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCorrection} className="space-y-4 mt-4 text-xs">
              <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200 text-emerald-950">
                <p>
                  <strong>Provenance Protection:</strong> Changing this value preserves the original optical scan and registers a timestamped user audit tag.
                </p>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Test Name</label>
                <input
                  type="text"
                  value={editingTestName}
                  disabled
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-600"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Confirmed Value (as printed on your original report)
                </label>
                <input
                  type="text"
                  value={correctedValue}
                  onChange={(e) => setCorrectedValue(e.target.value)}
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-900"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingReport(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Save Correction & Audit
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
