"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  TrendingUp,
  Download,
  Calendar,
  Sparkles,
  Info,
  Check,
  RotateCcw,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const LongitudinalCharts: React.FC = () => {
  const {
    biomarkers,
    selectedBiomarkers,
    toggleBiomarkerSelection,
    clearBiomarkerSelections,
    patient,
  } = useGlobalState();

  const [timeRange, setTimeRange] = useState<"All Data" | "Month" | "Year" | "Custom">("Year");
  const [showPredictions, setShowPredictions] = useState(true);

  // Biomarkers to render in the top charts (filter selected ones or default to CO2 & Creatinine)
  const chartItems = biomarkers.filter((b) => selectedBiomarkers.includes(b.id));
  const activeCharts = chartItems.length > 0 ? chartItems : biomarkers.slice(3, 6);

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Top Card: Time Range Tabs & Longitudinal Line Charts (Matching Screenshot) */}
      <Card className="border-emerald-100 bg-white shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-4">
          {/* Timeframe Filter Buttons */}
          <div className="flex items-center justify-between pb-3 border-b border-emerald-50">
            <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/80">
              {(["All Data", "Month", "Year", "Custom"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setTimeRange(tab)}
                  className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all ${
                    timeRange === tab
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Prediction Feature Toggle (Section F) */}
            <div className="flex items-center space-x-1.5 text-xs">
              <label className="flex items-center space-x-1.5 cursor-pointer text-slate-700 font-medium">
                <input
                  type="checkbox"
                  checked={showPredictions}
                  onChange={(e) => setShowPredictions(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
                />
                <span className="text-[11px] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  AI Trend Forecast
                </span>
              </label>
            </div>
          </div>

          {/* Longitudinal Line Charts for Selected Biomarkers */}
          <div className="space-y-6">
            {activeCharts.slice(0, 3).map((metric) => {
              const yearsData = metric.historicalYears;
              const minVal = Math.min(...yearsData.map((d) => d.value)) * 0.85;
              const maxVal = Math.max(...yearsData.map((d) => d.value)) * 1.15;
              const range = maxVal - minVal || 1;

              // Generate SVG points
              const width = 360;
              const height = 90;
              const points = yearsData.map((d, idx) => {
                const x = 30 + (idx / (yearsData.length - 1)) * (width - 60);
                const y = height - 20 - ((d.value - minVal) / range) * (height - 35);
                return { x, y, year: d.year, value: d.value };
              });

              const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");

              // Forecast point (Section F)
              let forecastPoint = null;
              if (showPredictions && metric.predictedForecast) {
                const fx = width - 15;
                const fy =
                  height - 20 - ((metric.predictedForecast.projectedValue - minVal) / range) * (height - 35);
                forecastPoint = {
                  x: fx,
                  y: fy,
                  year: metric.predictedForecast.year,
                  val: metric.predictedForecast.projectedValue,
                  low: metric.predictedForecast.confidenceLow,
                  high: metric.predictedForecast.confidenceHigh,
                };
              }

              return (
                <div key={metric.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">{metric.name}</h4>
                      <span className="text-[10px] text-slate-500 font-medium">
                        Normal Range: {metric.normalMin} - {metric.normalMax} {metric.unit}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-800">
                        Latest: {metric.displayValue} {metric.unit}
                      </span>
                      <Badge
                        variant={metric.status === "normal" ? "brand" : "warning"}
                        className="text-[9px] px-1.5 py-0"
                      >
                        {metric.labFlag}
                      </Badge>
                    </div>
                  </div>

                  {/* SVG Chart Box */}
                  <div className="bg-slate-50/50 rounded-xl p-2.5 border border-slate-100 relative">
                    <svg
                      viewBox={`0 0 ${width} ${height}`}
                      className="w-full h-24 overflow-visible"
                    >
                      {/* Grid lines */}
                      <line x1="20" y1="20" x2={width - 20} y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line
                        x1="20"
                        y1={height - 20}
                        x2={width - 20}
                        y2={height - 20}
                        stroke="#e2e8f0"
                        strokeWidth="1"
                      />

                      {/* Main Trend Line */}
                      <polyline
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={polylinePoints}
                      />

                      {/* Forecast Dotted Line (Section F) */}
                      {forecastPoint && points.length > 0 && (
                        <>
                          <line
                            x1={points[points.length - 1].x}
                            y1={points[points.length - 1].y}
                            x2={forecastPoint.x}
                            y2={forecastPoint.y}
                            stroke="#059669"
                            strokeWidth="2"
                            strokeDasharray="4,4"
                          />
                          {/* Forecast Point Circle */}
                          <circle
                            cx={forecastPoint.x}
                            cy={forecastPoint.y}
                            r="5"
                            fill="#34d399"
                            stroke="#065f46"
                            strokeWidth="1.5"
                          />
                          <text
                            x={forecastPoint.x}
                            y={forecastPoint.y - 8}
                            textAnchor="middle"
                            className="text-[9px] font-bold fill-emerald-800"
                          >
                            ~{forecastPoint.val}
                          </text>
                        </>
                      )}

                      {/* Historical Data Points */}
                      {points.map((p, i) => (
                        <g key={i}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="4.5"
                            fill="#10b981"
                            stroke="#ffffff"
                            strokeWidth="2"
                            className="transition-transform hover:scale-125 cursor-pointer"
                          />
                          {/* Value label on top of point */}
                          <text
                            x={p.x}
                            y={p.y - 7}
                            textAnchor="middle"
                            className="text-[9px] font-bold fill-slate-700"
                          >
                            {p.value}
                          </text>
                          {/* Year label below bottom axis */}
                          <text
                            x={p.x}
                            y={height - 6}
                            textAnchor="middle"
                            className="text-[10px] font-medium fill-slate-500 font-mono"
                          >
                            {p.year}
                          </text>
                        </g>
                      ))}
                    </svg>

                    {/* Section F Clinical Disclaimer for Prediction */}
                    {showPredictions && metric.predictedForecast && (
                      <p className="text-[10px] text-slate-500 italic mt-1 flex items-center gap-1">
                        <Info className="w-3 h-3 text-emerald-600" />
                        2024 forecast is an algorithmic estimate based on historical trajectory, not a diagnosis.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Middle Card: Multi-Component Selector Checkboxes (Exact match to screenshot) */}
      <Card className="border-emerald-100 bg-white shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-emerald-50">
            <span className="text-xs font-bold text-slate-900">
              Select up to 10 components
            </span>
            {selectedBiomarkers.length > 0 && (
              <button
                onClick={clearBiomarkerSelections}
                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Clear Selections ({selectedBiomarkers.length}/10)
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
            {biomarkers.slice(0, 12).map((item) => {
              const isSelected = selectedBiomarkers.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex items-center space-x-2 p-1.5 rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-emerald-50 text-emerald-900 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleBiomarkerSelection(item.id)}
                    className="rounded text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
                  />
                  <span className="text-[11px] truncate">{item.name}</span>
                </label>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Bottom Card: Download Results (Exact match to screenshot) */}
      <Card className="border-emerald-100 bg-white shadow-xs">
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Download Results</h4>
              <p className="text-[11px] text-slate-500">Save a table of your results as a PDF document</p>
            </div>
          </div>

          <Button
            size="sm"
            onClick={handleDownloadPDF}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 shadow-xs shrink-0"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Download
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
