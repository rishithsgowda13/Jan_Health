"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import { BiomarkerMetric } from "@/mockDatabase";
import {
  ChevronDown,
  ChevronUp,
  Info,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  X,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const LabPanelsBiomarkers: React.FC<{
  searchQuery: string;
  onOpenChatWithQuery?: (q: string) => void;
}> = ({ searchQuery, onOpenChatWithQuery }) => {
  const { biomarkers } = useGlobalState();

  // Collapsible panels state
  const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({
    "Comprehensive Metabolic Panel": true,
    "Lipid Panel": true,
    "TSH with Reflex": true,
  });

  const [selectedDetail, setSelectedDetail] = useState<BiomarkerMetric | null>(null);

  const togglePanel = (cat: string) => {
    setOpenPanels((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const filteredBiomarkers = biomarkers.filter((b) => {
    if (!searchQuery) return true;
    return (
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.whatItMeasures.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Group by category
  const categories: { title: string; count: number }[] = [
    { title: "TSH with Reflex", count: biomarkers.filter((b) => b.category === "TSH with Reflex").length },
    { title: "Lipid Panel", count: biomarkers.filter((b) => b.category === "Lipid Panel").length },
    { title: "Comprehensive Metabolic Panel", count: biomarkers.filter((b) => b.category === "Comprehensive Metabolic Panel").length },
  ];

  return (
    <div className="space-y-4">
      {categories.map((cat) => {
        const items = filteredBiomarkers.filter((b) => b.category === cat.title);
        if (items.length === 0 && searchQuery) return null;

        const isOpen = openPanels[cat.title] ?? true;

        return (
          <div key={cat.title} className="bg-white rounded-2xl border border-emerald-100 shadow-xs overflow-hidden">
            {/* Collapsible Panel Header Bar (Matching screenshot) */}
            <button
              onClick={() => togglePanel(cat.title)}
              className="w-full px-5 py-3.5 bg-slate-50/70 hover:bg-emerald-50/50 border-b border-emerald-100/60 flex items-center justify-between text-left transition-colors"
            >
              <div className="flex items-center space-x-2">
                <span className="font-bold text-slate-900 text-sm tracking-tight">
                  {cat.title} ({items.length})
                </span>
                <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
                  · Standard Laboratory Profiling
                </span>
              </div>
              <div className="text-slate-500 p-1">
                {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {/* Panel Body: Grid of Biomarker Gauge Cards (Matching Attached Screenshot) */}
            {isOpen && (
              <div className="p-4 sm:p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((b) => {
                    // Gauge calculations
                    const rangeSpan = b.gaugeMax - b.gaugeMin;
                    const clampedVal = Math.max(b.gaugeMin, Math.min(b.gaugeMax, b.value));
                    const percentage = Math.round(((clampedVal - b.gaugeMin) / rangeSpan) * 100);

                    const isNormal = b.status === "normal";
                    const isBorderline = b.status === "borderline";

                    return (
                      <div
                        key={b.id}
                        className="bg-white rounded-xl p-3.5 border border-emerald-100/90 hover:border-emerald-300 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between"
                      >
                        {/* Header: Name & View Detail */}
                        <div>
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-slate-900 text-xs tracking-tight">{b.name}</h4>
                            <button
                              onClick={() => setSelectedDetail(b)}
                              className="text-[11px] font-semibold text-slate-500 hover:text-emerald-700 flex items-center gap-1 transition-colors group"
                            >
                              <span>View Detail</span>
                              <Info className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600" />
                            </button>
                          </div>

                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Normal Range: {b.normalMin} - {b.normalMax} {b.unit}
                          </p>
                        </div>

                        {/* Gauge Slider Graphic (Exact layout of screenshot) */}
                        <div className="mt-4 pt-3 relative pb-1">
                          {/* Floating Value Pill attached to slider */}
                          <div
                            className="absolute -top-3 transform -translate-x-1/2 flex flex-col items-center pointer-events-none transition-all"
                            style={{ left: `${Math.max(12, Math.min(88, percentage))}%` }}
                          >
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-extrabold shadow-xs ${
                                isNormal
                                  ? "bg-emerald-600 text-white"
                                  : "bg-amber-500 text-white"
                              }`}
                            >
                              {b.displayValue}
                            </span>
                            <div
                              className={`w-1.5 h-1.5 rotate-45 -mt-0.5 ${
                                isNormal ? "bg-emerald-600" : "bg-amber-500"
                              }`}
                            />
                          </div>

                          {/* Gauge Horizontal Track */}
                          <div className="h-1.5 w-full bg-slate-200 rounded-full relative overflow-hidden flex">
                            {/* Low/Normal/High color gradients */}
                            <div className="h-full bg-amber-200/80 w-[20%]" />
                            <div className="h-full bg-emerald-500 w-[60%]" />
                            <div className="h-full bg-amber-400 w-[20%]" />
                          </div>

                          {/* Range Min & Max Labels Below Bar */}
                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-1.5">
                            <span>{b.gaugeMin}</span>
                            <span>{b.gaugeMax}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Section C: Detailed Biomarker Explainer Modal (AI Plain-Language Understanding) */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-emerald-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-emerald-100">
              <div>
                <div className="flex items-center space-x-2">
                  <Badge variant="brand" className="text-xs">
                    {selectedDetail.category}
                  </Badge>
                  <span className="text-xs text-slate-500">ABDM Diagnostic Standard</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-1">{selectedDetail.name}</h3>
              </div>
              <button
                onClick={() => setSelectedDetail(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mt-4 text-xs">
              {/* Value Summary Card */}
              <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-slate-600 font-semibold uppercase block">
                    Your Test Result
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-2xl font-black text-slate-900">
                      {selectedDetail.displayValue}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">{selectedDetail.unit}</span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Standard Laboratory Range: {selectedDetail.normalMin} - {selectedDetail.normalMax} {selectedDetail.unit}
                  </span>
                </div>

                <Badge
                  variant={selectedDetail.status === "normal" ? "brand" : "warning"}
                  className="text-xs font-bold px-3 py-1"
                >
                  Lab Flag: {selectedDetail.labFlag}
                </Badge>
              </div>

              {/* What It Measures */}
              <div>
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-emerald-600" />
                  What this biomarker measures
                </h4>
                <p className="text-slate-600 mt-1 leading-relaxed">{selectedDetail.whatItMeasures}</p>
              </div>

              {/* Why It Was Ordered */}
              <div>
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Why clinicians order this test
                </h4>
                <p className="text-slate-600 mt-1 leading-relaxed">{selectedDetail.whyOrdered}</p>
              </div>

              {/* Section C: Medical Limitations & Single-Test Warning */}
              <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200 text-amber-900 leading-relaxed">
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Clinical Understanding Notice</span>
                </div>
                <p className="text-[11px]">
                  A single test result should <strong>never be treated as a definitive diagnosis</strong>. Laboratory values are subject to transient physiological variations, hydration status, medications, and testing methodologies. Always review values in consultation with your doctor.
                </p>
              </div>

              {/* Suggested Questions to Ask Your Doctor */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  Suggested Questions for Dr. Evelyn Sterling
                </h4>
                <ul className="space-y-1.5 text-[11px] text-slate-700 list-disc list-inside">
                  <li>"Is this {selectedDetail.name} level consistent with my overall clinical history?"</li>
                  <li>"Could my current medications or diet have contributed to this reading?"</li>
                  <li>"Do we need a follow-up test in a few weeks to monitor this trend?"</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const query = `Explain my ${selectedDetail.name} test (${selectedDetail.displayValue} ${selectedDetail.unit})`;
                    setSelectedDetail(null);
                    if (onOpenChatWithQuery) {
                      onOpenChatWithQuery(query);
                    }
                  }}
                  className="text-xs border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                >
                  <MessageSquare className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  Ask AI Companion
                </Button>

                <Button
                  size="sm"
                  onClick={() => setSelectedDetail(null)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                >
                  Close Detail
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
