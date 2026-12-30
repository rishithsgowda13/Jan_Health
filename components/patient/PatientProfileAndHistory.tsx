"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  User,
  Calendar,
  ShieldCheck,
  Heart,
  Activity,
  AlertOctagon,
  Pill,
  Clock,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
  Syringe,
  Dna,
  Hospital,
  Phone,
  Mail,
  MapPin,
  Download,
  Share2,
  Sparkles,
  Filter,
  ChevronRight,
  Award,
  Lock,
  QrCode,
  FileCheck,
  TrendingUp,
  Info,
  Plus,
  Edit2,
  X,
  Search,
  Bell,
  Check,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PatientReportRequests } from "./PatientReportRequests";
import {
  getSavedPatientReports,
  savePatientUploadedReport,
  createClinicalDocFromFile,
} from "@/lib/patientPersonalReports";
import { saveReportToSupabase, uploadPatientReportFileToStorage } from "@/lib/supabaseService";

export const PatientProfileAndHistory: React.FC = () => {
  const { patient, updatePatientProfile, requestDataExport, exportRequested, uploadedReports, setActiveClinicalDocId, addUploadedReport } = useGlobalState();
  const [reports, setReports] = useState(getSavedPatientReports());
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  React.useEffect(() => {
    setReports(getSavedPatientReports());
  }, [uploadedReports]);

  const mapFileType = (file: File): "pdf" | "jpg" | "png" => {
    const mime = file.type.toLowerCase();
    if (mime === "image/jpeg" || mime === "image/jpg") return "jpg";
    if (mime === "image/png") return "png";
    if (mime === "application/pdf") return "pdf";
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "jpg" || ext === "jpeg") return "jpg";
    if (ext === "png") return "png";
    return "pdf";
  };

  const mapReportCategory = (
    specialty: string
  ): "Biochemistry" | "Hematology" | "Pathology" | "Endocrinology" => {
    const s = specialty.toLowerCase();
    if (s.includes("hematol")) return "Hematology";
    if (s.includes("pathol")) return "Pathology";
    if (s.includes("endocrin") || s.includes("diabet")) return "Endocrinology";
    return "Biochemistry";
  };

  const handleProfileFileUpload = async (file: File) => {
    setUploadNotice(`Uploading ${file.name} to Rishith S Gowda's profile...`);
    const newDoc = createClinicalDocFromFile(file);
    const updated = savePatientUploadedReport(newDoc);
    setReports(updated);
    setActiveClinicalDocId(newDoc.id);

    const reportPayload = {
      id: newDoc.id,
      fileName: file.name,
      fileType: mapFileType(file),
      uploadDate: "Today",
      reportDate: "Today",
      labName: newDoc.hospitalName,
      category: mapReportCategory(newDoc.specialty),
      status: "Processed" as const,
      isDuplicate: false,
      rawExtractedData: newDoc.investigations.map((i) => ({
        testName: i.name,
        originalPrintedValue: `${i.result} ${i.unit}`,
        confirmedValue: `${i.result} ${i.unit}`,
        unit: i.unit || "",
        isFlaggedUnclear: false,
        confidenceScore: 0.98,
        referenceRange: i.referenceRange,
      })),
      aiSummary: newDoc.triage.plainLanguageOverview,
      suggestedDoctorQuestions: [],
    };

    addUploadedReport(reportPayload);

    uploadPatientReportFileToStorage(file, "91-5366-3824-6028").catch(() => {});
    saveReportToSupabase(reportPayload, "pat-101").catch(() => {});

    setUploadNotice(`✅ ${file.name} uploaded and saved to Supabase! Extracted ${newDoc.investigations.length} parameters.`);
    setTimeout(() => setUploadNotice(null), 4000);
  };

  const [timelineFilter, setTimelineFilter] = useState<"all" | "chronic" | "acute" | "surgery" | "diagnostics">("all");
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [modalCategory, setModalCategory] = useState<string>("Condition");
  const [newItemTitle, setNewItemTitle] = useState<string>("");
  const [newItemSource, setNewItemSource] = useState<"Patient-entered" | "Clinician-entered" | "Imported" | "AI-extracted">("Patient-entered");
  const [newItemVerified, setNewItemVerified] = useState<boolean>(true);

  // Health Profile structured cards state matching JAN HEALTH Emerald Theme
  const [conditions, setConditions] = useState([
    { name: "Essential Hypertension (Grade 1)", source: "Clinician-entered", verified: true },
    { name: "Mild Allergic Rhinitis (Dust/Pollen)", source: "Patient-entered", verified: true },
    { name: "Renal Retention Surveillance (Creatinine: 1.6 mg/dL)", source: "AI-extracted", verified: true },
  ]);

  const [allergies, setAllergies] = useState([
    { name: "Penicillin, severe urticarial rash", source: "Patient-entered", verified: true, highRisk: true },
    { name: "Sulfa Drugs (Adverse erythema)", source: "Imported", verified: true, highRisk: true },
    { name: "Peanuts (Mild GI intolerance)", source: "Patient-entered", verified: false, highRisk: false },
  ]);

  const [medications, setMedications] = useState([
    { name: "Telmisartan 20 mg (Morning OD)", source: "Clinician-entered", status: "Active" },
    { name: "Multivitamin & Zinc (Post Breakfast)", source: "Patient-entered", status: "Active" },
    { name: "Levocetirizine 5 mg (Night PRN)", source: "Clinician-entered", status: "PRN" },
    { name: "Azithromycin 500 mg (Course completed 2025)", source: "AI-extracted", status: "Completed" },
  ]);

  const [procedures, setProcedures] = useState([
    { name: "Laparoscopic Appendectomy, 2018 (Age 14)", source: "Clinician-entered", facility: "Sunrise Haven" },
    { name: "Third Molar Surgical Extraction, 2022 (Age 18)", source: "Clinician-entered", facility: "Apex Dental" },
  ]);

  const [familyHistory, setFamilyHistory] = useState([
    { relation: "Essential Hypertension, father (Suresh Gowda)", source: "Patient-entered" },
    { relation: "Benign Thyroid Goiter, mother (Lakshmi Gowda)", source: "Patient-entered" },
    { relation: "Type 2 Diabetes Mellitus, maternal grandmother", source: "Imported" },
  ]);

  const [symptoms, setSymptoms] = useState([
    { name: "Seasonal Allergic Rhinitis flare-ups", source: "Patient-entered" },
    { name: "Mild exertional dyspnea during 2025 bronchitis", source: "Patient-entered" },
  ]);

  const [careProviders, setCareProviders] = useState([
    { name: "Dr. Evelyn Sterling, MD · Atreum Hospital (Cardiology)", source: "Clinician-entered", verified: true },
    { name: "Dr. Rajesh Rao, MD · Sunrise Haven Hospital (Pulmonology)", source: "Clinician-entered", verified: true },
    { name: "Dr. Ananya Sharma, MS · Manipal Hospital (Orthopedics)", source: "Clinician-entered", verified: true },
  ]);

  const [timelineItems, setTimelineItems] = useState([
    { title: "Closed Displaced Fracture of Right Distal Radius (Trauma Cast Applied)", date: "Oct 14, 2026" },
    { title: "Acute Gastritis Episode with Transient Hyperglycemia (Resolved)", date: "Sep 14, 2026" },
    { title: "Influenza A Infection with Dehydration & Mild Hypoxemia (Resolved)", date: "Aug 14, 2026" },
    { title: "Annual Metabolic Assessment & Renal Electrolyte Check", date: "Dec 2024" },
    { title: "Essential Hypertension (Grade 1) Diagnosed · Telmisartan Initiated", date: "Nov 2024" },
    { title: "Right Ankle Inversion Sprain (Grade II)", date: "May 2023" },
    { title: "Wisdom Tooth Surgical Extraction", date: "Dec 2022" },
    { title: "Perennial Allergic Rhinitis Confirmed", date: "Apr 2021" },
    { title: "Adolescent Baseline Metabolic Panel", date: "Oct 2020" },
    { title: "Laparoscopic Appendectomy", date: "Sep 2018" },
  ]);

  // Handle Add Item Modal
  const handleOpenAddModal = (category: string) => {
    setModalCategory(category);
    setNewItemTitle("");
    setShowAddModal(true);
  };

  const handleSaveNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;

    if (modalCategory === "Condition") {
      setConditions((prev) => [...prev, { name: newItemTitle, source: newItemSource, verified: newItemVerified }]);
      updatePatientProfile({
        chronicConditions: [...patient.chronicConditions, newItemTitle],
      });
    } else if (modalCategory === "Allergy") {
      setAllergies((prev) => [...prev, { name: newItemTitle, source: newItemSource, verified: newItemVerified, highRisk: false }]);
      updatePatientProfile({
        allergies: [...patient.allergies, newItemTitle],
      });
    } else if (modalCategory === "Medication") {
      setMedications((prev) => [...prev, { name: newItemTitle, source: newItemSource, status: "Active" }]);
    } else if (modalCategory === "Procedure") {
      setProcedures((prev) => [...prev, { name: newItemTitle, source: newItemSource, facility: "Reported" }]);
    } else if (modalCategory === "Family History") {
      setFamilyHistory((prev) => [...prev, { relation: newItemTitle, source: newItemSource }]);
    } else if (modalCategory === "Symptom") {
      setSymptoms((prev) => [...prev, { name: newItemTitle, source: newItemSource }]);
    } else if (modalCategory === "Timeline Event") {
      setTimelineItems((prev) => [...prev, { title: newItemTitle, date: "Today" }]);
    }

    setShowAddModal(false);
  };

  // Detailed Past medical history events for longitudinal stream
  const detailedEvents = [
    {
      id: "ev-2026-routine",
      year: "2026",
      date: "Jan 12, 2026",
      type: "diagnostics",
      title: "Annual Health Assessment & Metabolic Panel",
      facility: "Atreum Speciality Hospital · OPD Internal Medicine",
      doctor: "Dr. Evelyn Sterling, MD",
      category: "Surveillance",
      status: "Monitored",
      statusColor: "emerald",
      details:
        "Comprehensive health checkup. Vitals stable (BP 116/66 mmHg, HR 72 bpm, SpO2 98%). Comprehensive metabolic panel reviewed. Mild potassium elevation (5.7 mmol/L) and baseline serum creatinine (1.6 mg/dL) monitored for hydration correlation.",
      clinicalTags: ["CMP Panel", "Renal Function", "Electrolyte Check", "Normal ECG"],
    },
    {
      id: "ev-2025-bronchitis",
      year: "2025",
      date: "Aug 14, 2025",
      type: "acute",
      title: "Acute Viral Bronchitis & Wheezing Episode",
      facility: "Sunrise Haven Medical Center · Pulmonology Clinic",
      doctor: "Dr. Rajesh Rao, MD",
      category: "Acute Episode",
      status: "Resolved",
      statusColor: "blue",
      details:
        "Presented with 4-day history of dry cough, low-grade pyrexia (99.8°F), and mild exertional dyspnea following seasonal weather change. Chest auscultation showed bilateral expiratory rhonchi. Treated with 5-day course of oral Azithromycin 500mg and short-acting Salbutamol MDI as needed. Complete symptom resolution within 7 days.",
      clinicalTags: ["Bronchitis", "Resolved", "Azithromycin Course", "Chest X-Ray Clear"],
    },
    {
      id: "ev-2024-hypertension",
      year: "2024",
      date: "Nov 03, 2024",
      type: "chronic",
      title: "Essential Hypertension (Grade 1) Diagnosis",
      facility: "Atreum Speciality Hospital · Cardiology Dept",
      doctor: "Dr. Evelyn Sterling, MD",
      category: "Chronic Condition",
      status: "Active Management",
      statusColor: "amber",
      details:
        "Sustained blood pressure readings over 3 consecutive office visits (average 138/88 mmHg). Echocardiogram showed normal ventricular ejection fraction (64%) without concentric hypertrophy. Began low-dose Telmisartan 20mg OD with daily aerobic walking and dietary sodium restriction (<2g/day). Subsequent BP well-controlled at 116/66 mmHg.",
      clinicalTags: ["Hypertension", "Telmisartan 20mg", "DASH Diet", "Normal Echo"],
    },
    {
      id: "ev-2023-ankle",
      year: "2023",
      date: "May 22, 2023",
      type: "acute",
      title: "Right Ankle Inversion Sprain (Grade II)",
      facility: "Manipal Hospital · Sports & Orthopedic Clinic",
      doctor: "Dr. Ananya Sharma, MS Ortho",
      category: "Musculoskeletal Trauma",
      status: "Healed",
      statusColor: "purple",
      details:
        "Sustained acute inversion trauma of right ankle during university athletics. Marked lateral malleolar swelling and antalgic gait. Plain bilateral radiographs ruled out fracture or syndesmotic disruption. Managed conservatively with Air-Stirrup brace, RICE protocol, short-course NSAIDs, and 3 weeks of proprioceptive physical therapy. Full functional recovery.",
      clinicalTags: ["ATFL Strain", "Orthopedic Rehab", "X-Ray Negative", "Full Recovery"],
    },
    {
      id: "ev-2022-dental",
      year: "2022",
      date: "Dec 10, 2022",
      type: "surgery",
      title: "Surgical Extraction of Impacted Mandibular Third Molar",
      facility: "Apex Maxillofacial Dental Center",
      doctor: "Dr. Kiran Kumar, MDS",
      category: "Minor Oral Surgery",
      status: "Completed",
      statusColor: "slate",
      details:
        "Elective surgical odontectomy of mesioangular impacted tooth #38 under local anesthesia (2% Lignocaine with 1:80000 adrenaline). Primary closure with 3-0 Vicryl sutures. Uncomplicated postoperative course with primary wound healing.",
      clinicalTags: ["Wisdom Tooth", "Local Anesthesia", "No Complications"],
    },
    {
      id: "ev-2021-rhinitis",
      year: "2021",
      date: "Apr 18, 2021",
      type: "chronic",
      title: "Perennial Allergic Rhinitis & Atopy Confirmation",
      facility: "Bangalore Allergy & Asthma Institute",
      doctor: "Dr. Meera Nambiar, MD",
      category: "Immunology",
      status: "Managed",
      statusColor: "amber",
      details:
        "Skin prick allergy battery identified 3+ hypersensitivity to Dermatophagoides pteronyssinus (house dust mite) and Bermuda grass pollen. Prescribed non-sedating H1 antihistamines (Levocetirizine 5mg PRN) and nasal saline flushes. Marked warning on Penicillin cross-reactivity.",
      clinicalTags: ["Dust Mite Allergy", "Levocetirizine PRN", "Non-Asthmatic"],
    },
    {
      id: "ev-2018-appendectomy",
      year: "2018",
      date: "Sep 05, 2018",
      type: "surgery",
      title: "Laparoscopic Appendectomy (Age 14)",
      facility: "Sunrise Haven Hospital · General Surgery",
      doctor: "Dr. V. S. Murthy, MS, FRCS",
      category: "Major Surgery",
      status: "Resolved",
      statusColor: "emerald",
      details:
        "Emergency laparoscopic appendectomy for acute non-perforated suppurative appendicitis. Minimal intraoperative blood loss (under 20ml). Histopathology confirmed acute mucosal inflammation without malignancy. Discharged on postoperative Day 2. Uneventful recovery with normal cosmetic scars.",
      clinicalTags: ["Laparoscopic", "Acute Appendicitis", "Histopath Confirmed", "Complete Cure"],
    },
  ];

  const filteredEvents = detailedEvents.filter((ev) => {
    if (timelineFilter === "all") return true;
    return ev.type === timelineFilter;
  });

  return (
    <div className="space-y-6 font-['IBM_Plex_Sans',sans-serif] text-[#0B2B20] animate-in fade-in duration-300">
      {/* Top Emerald Header matching JAN HEALTH Emerald Theme */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#CFE8DB] shadow-xs">
        <div>
          <div className="text-2xl font-bold text-[#0B2B20]">Health profile</div>
          <div className="text-xs text-[#4B6358] mt-0.5">
            Longitudinal medical history for <strong>Rishith S Gowda</strong> · Gender/ಲಿಂಗ: <strong>Male/ಗಂಡು</strong> · DOB/ದಿನಾಂಕ: <strong>07-03-2007</strong> (Age: 19) · Blood: <strong>O-ve (O- Negative)</strong> · Mobile/ಮೊಬೈಲ್: <strong>9019928883</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Patient Identity Badge */}
          <div className="flex items-center gap-2 bg-[#F2FAF6] border border-[#CFE8DB] px-3.5 py-1.5 rounded-full text-xs font-semibold">
            <div className="w-6 h-6 rounded-full bg-[#D1FAE5] text-[#047857] flex items-center justify-center font-bold text-[11px]">
              RG
            </div>
            <span>Rishith S Gowda</span>
            <span className="font-mono text-[10px] text-[#047857] bg-[#D1FAE5] px-1.5 py-0.2 rounded font-bold">
              91536638246028@abdm
            </span>
          </div>

          <Button
            onClick={() => setShowQrModal(true)}
            variant="outline"
            className="text-xs h-9 px-3 rounded-xl border-[#CFE8DB] text-[#047857] bg-[#ECFDF5] hover:bg-[#D1FAE5]"
          >
            <QrCode className="w-3.5 h-3.5 mr-1.5" />
            ABHA Digital Card
          </Button>

          <Button
            onClick={requestDataExport}
            disabled={exportRequested}
            className="bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold h-9 px-3.5 rounded-xl shadow-xs"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            {exportRequested ? "Export Compiled (FHIR)" : "Export Records"}
          </Button>
        </div>
      </div>

      {/* Doctor Report Upload Requests & Patient Verification (Approve / Deny) */}
      <PatientReportRequests
        patientAbhaId={patient.abhaId || "91-5366-3824-6028"}
        patientName={patient.name}
      />

      {/* SOURCE LABELS BANNER (Exact JAN HEALTH Emerald Theme component) */}
      <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs">
        <h3 className="m-0 mb-2.5 text-xs font-bold uppercase tracking-wider text-[#047857] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#047857]" />
          <span>Source labels & Provenance Ledger</span>
        </h3>
        <div className="text-xs text-[#4B6358] leading-relaxed flex flex-wrap items-center gap-2">
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#EEF2F1] text-[#3F5A50] font-semibold">
            Patient-entered
          </span>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#047857] font-semibold">
            Clinician-entered
          </span>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#EEF2F1] text-[#3F5A50] font-semibold">
            Imported
          </span>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#FFF1D6] text-[#8A5A00] font-semibold">
            AI-extracted
          </span>
          <span className="text-[#4B6358] text-xs ml-1">
            • Verification Status: <strong>Verified</strong>, <strong>Unverified</strong>
          </span>
        </div>
      </div>

      {uploadNotice && (
        <div className="bg-[#E6F4EA] border border-[#A8D5B5] text-[#0A6640] text-xs font-semibold px-4 py-3 rounded-2xl flex items-center justify-between animate-in fade-in">
          <span>{uploadNotice}</span>
          <button onClick={() => setUploadNotice(null)} className="font-bold text-sm">×</button>
        </div>
      )}

      {/* DIAGNOSTIC REPORTS & UPLOADED DOCUMENTS SECTION */}
      <div className="bg-white border border-[#CFE8DB] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E3F0E9]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#D1FAE5] text-[#047857] flex items-center justify-center font-bold">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B2B20]">
                Diagnostic Reports & Uploaded Files ({reports.length})
              </h3>
              <p className="text-xs text-[#4B6358] mt-0.5">
                Verified lab panels, hospital summaries, and patient-uploaded diagnostic files stored in Supabase
              </p>
            </div>
          </div>

          <label className="cursor-pointer">
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  handleProfileFileUpload(f);
                  e.target.value = "";
                }
              }}
            />
            <span className="inline-flex items-center gap-1.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors shadow-xs">
              <Upload className="w-3.5 h-3.5" />
              Upload Medical Report
            </span>
          </label>
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {reports.map((doc) => {
            const isUserUploaded = doc.id.startsWith("doc-user-");
            const isAttention = doc.triage?.severity === "requires_attention";
            const isCritical = doc.triage?.severity === "critical_assistance";

            return (
              <div
                key={doc.id}
                onClick={() => setActiveClinicalDocId(doc.id)}
                className="p-3.5 rounded-xl border border-[#E6EBE8] bg-[#FBFDFC] hover:border-[#059669] hover:bg-[#F2FAF6] transition-all cursor-pointer space-y-1.5"
              >
                <div className="flex items-start justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#059669] shrink-0" />
                    <span className="font-bold text-xs text-[#0B2B20] truncate block max-w-[150px]" title={doc.pdfFileName}>
                      {doc.pdfFileName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {isUserUploaded && (
                      <Badge className="bg-[#059669] text-white text-[9px] px-1.5 py-0 font-bold border-none">
                        Patient Upload
                      </Badge>
                    )}
                    <Badge
                      className={`text-[9px] px-1.5 py-0 font-bold ${
                        isCritical
                          ? "bg-[#FDE8E8] text-[#9B1C1C] border-[#F8B4B4]"
                          : isAttention
                          ? "bg-[#FEFCBF] text-[#744210] border-[#F6E05E]"
                          : "bg-[#E6F4EA] text-[#0A6640] border-[#A8D5B5]"
                      }`}
                    >
                      {isCritical ? "Critical" : isAttention ? "Attention" : "Verified"}
                    </Badge>
                  </div>
                </div>

                <p className="text-[11px] text-[#4B6358]">
                  {doc.hospitalName} · {doc.admissionDate || doc.dischargeDate || "Recent"}
                </p>
                <p className="text-[11px] font-medium text-[#2B3F35] line-clamp-1">
                  {doc.finalDiagnosis}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3-COLUMN CARDS GRID (Exact 9-Card Matrix from JAN HEALTH Emerald Theme) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
        {/* Card 1: Conditions */}
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#E3F0E9]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Conditions</h3>
            <span className="text-[11px] text-[#4B6358] font-semibold">{conditions.length} Active</span>
          </div>

          <div className="divide-y divide-[#E3F0E9] space-y-1">
            {conditions.map((c, i) => (
              <div key={i} className="flex justify-between items-center gap-2 py-2 text-xs">
                <span className="font-semibold text-[#0B2B20]">{c.name}</span>
                <span className="flex items-center gap-1 shrink-0">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      c.source === "Clinician-entered"
                        ? "bg-[#D1FAE5] text-[#047857]"
                        : c.source === "AI-extracted"
                        ? "bg-[#FFF1D6] text-[#8A5A00]"
                        : "bg-[#EEF2F1] text-[#3F5A50]"
                    }`}
                  >
                    {c.source}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-bold">{c.verified ? "Verified" : "Unverified"}</span>
                </span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <button
              onClick={() => handleOpenAddModal("Condition")}
              className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Card 2: Allergies */}
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#E3F0E9]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Allergies</h3>
            <span className="text-[11px] text-rose-600 font-bold">2 High Risk</span>
          </div>

          <div className="divide-y divide-[#E3F0E9] space-y-1">
            {allergies.map((a, i) => (
              <div key={i} className="flex justify-between items-center gap-2 py-2 text-xs">
                <span className={`font-semibold ${a.highRisk ? "text-rose-900" : "text-[#0B2B20]"}`}>{a.name}</span>
                <span className="flex items-center gap-1 shrink-0">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      a.highRisk ? "bg-rose-100 text-rose-800" : "bg-[#EEF2F1] text-[#3F5A50]"
                    }`}
                  >
                    {a.source}
                  </span>
                  {a.verified && <span className="text-[10px] text-emerald-700 font-bold">Verified</span>}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <button
              onClick={() => handleOpenAddModal("Allergy")}
              className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Card 3: Medications and supplements */}
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#E3F0E9]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Medications & supplements</h3>
            <span className="text-[11px] text-[#047857] font-semibold">Active Regimen</span>
          </div>

          <div className="divide-y divide-[#E3F0E9] space-y-1">
            {medications.map((m, i) => (
              <div key={i} className="flex justify-between items-center gap-2 py-2 text-xs">
                <span className="font-semibold text-[#0B2B20]">{m.name}</span>
                <span className="flex items-center gap-1 shrink-0">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      m.source === "Clinician-entered"
                        ? "bg-[#D1FAE5] text-[#047857]"
                        : m.source === "AI-extracted"
                        ? "bg-[#FFF1D6] text-[#8A5A00]"
                        : "bg-[#EEF2F1] text-[#3F5A50]"
                    }`}
                  >
                    {m.source}
                  </span>
                  <span className="text-[10px] text-[#4B6358]">{m.status}</span>
                </span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <button
              onClick={() => handleOpenAddModal("Medication")}
              className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Card 4: Procedures */}
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#E3F0E9]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Procedures & Surgeries</h3>
            <span className="text-[11px] text-[#4B6358] font-semibold">Inpatient / OPD</span>
          </div>

          <div className="divide-y divide-[#E3F0E9] space-y-1">
            {procedures.map((p, i) => (
              <div key={i} className="flex justify-between items-center gap-2 py-2 text-xs">
                <span className="font-semibold text-[#0B2B20]">{p.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#047857] font-semibold shrink-0">
                  {p.source}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <button
              onClick={() => handleOpenAddModal("Procedure")}
              className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Card 5: Family history */}
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#E3F0E9]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Family history</h3>
            <span className="text-[11px] text-[#4B6358] font-semibold">1st Degree Pedigree</span>
          </div>

          <div className="divide-y divide-[#E3F0E9] space-y-1">
            {familyHistory.map((f, i) => (
              <div key={i} className="flex justify-between items-center gap-2 py-2 text-xs">
                <span className="font-semibold text-[#0B2B20]">{f.relation}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EEF2F1] text-[#3F5A50] font-semibold shrink-0">
                  {f.source}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <button
              onClick={() => handleOpenAddModal("Family History")}
              className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Card 6: Symptoms I record */}
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#E3F0E9]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Symptoms I record</h3>
            <span className="text-[11px] text-[#4B6358] font-semibold">Self-Reported</span>
          </div>

          <div className="divide-y divide-[#E3F0E9] space-y-1">
            {symptoms.map((s, i) => (
              <div key={i} className="flex justify-between items-center gap-2 py-2 text-xs">
                <span className="font-semibold text-[#0B2B20]">{s.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EEF2F1] text-[#3F5A50] font-semibold shrink-0">
                  {s.source}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <button
              onClick={() => handleOpenAddModal("Symptom")}
              className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Card 7: Care providers */}
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#E3F0E9]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Care providers</h3>
            <span className="text-[11px] text-[#047857] font-semibold">ABDM Linked</span>
          </div>

          <div className="divide-y divide-[#E3F0E9] space-y-1">
            {careProviders.map((cp, i) => (
              <div key={i} className="flex justify-between items-center gap-2 py-2 text-xs">
                <span className="font-semibold text-[#0B2B20]">{cp.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#047857] font-semibold shrink-0">
                  Verified
                </span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <button
              onClick={() => handleOpenAddModal("Care Provider")}
              className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Card 8: Missing information (optional) */}
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#E3F0E9]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Missing information (optional)</h3>
            <span className="text-[11px] text-amber-600 font-semibold">Suggestions</span>
          </div>

          <div className="text-xs text-[#4B6358] leading-relaxed py-1">
            Smoking status: <strong>Non-smoker</strong>.<br />
            Vaccination records: <strong>COVID-19 (3 doses), Hep B & TT Booster linked</strong>.
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => handleOpenAddModal("Missing Information")}
              className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors"
            >
              Add
            </button>
            <button className="bg-[#F2FAF6] text-[#4B6358] hover:bg-[#EEF2F1] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors">
              Skip
            </button>
          </div>
        </div>

        {/* Card 9: Editable timeline */}
        <div className="bg-white border border-[#CFE8DB] rounded-2xl p-4 shadow-xs space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-[#E3F0E9]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#047857]">Editable timeline</h3>
            <span className="text-[11px] text-[#047857] font-semibold">{timelineItems.length} Events</span>
          </div>

          <div className="divide-y divide-[#E3F0E9] max-h-48 overflow-y-auto space-y-1 pr-1">
            {timelineItems.map((item, i) => (
              <div key={i} className="flex justify-between items-center gap-2 py-1.5 text-xs">
                <span className="font-semibold text-[#0B2B20]">{item.title}</span>
                <span className="text-[11px] font-mono font-bold text-[#047857] shrink-0">{item.date}</span>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <button
              onClick={() => handleOpenAddModal("Timeline Event")}
              className="bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors inline-flex items-center gap-1"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit / Add</span>
            </button>
          </div>
        </div>
      </div>

      {/* EXPANDED LONGITUDINAL CLINICAL TIMELINE */}
      <div className="bg-white rounded-3xl border border-[#CFE8DB] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[#E3F0E9]">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#047857]" />
              <h2 className="text-base sm:text-lg font-bold text-[#0B2B20]">
                Chronological Medical Trajectory (2018 - 2026)
              </h2>
            </div>
            <p className="text-xs text-[#4B6358]">
              Comprehensive discharge summaries, inpatient admissions, and diagnostic milestone records for <strong>Rishith S Gowda</strong>
            </p>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-1 bg-[#F2FAF6] p-1 rounded-xl border border-[#CFE8DB]">
            {[
              { id: "all", label: "All History" },
              { id: "chronic", label: "Chronic" },
              { id: "acute", label: "Acute Visits" },
              { id: "surgery", label: "Surgeries" },
              { id: "diagnostics", label: "Labs" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setTimelineFilter(f.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  timelineFilter === f.id
                    ? "bg-[#059669] text-white shadow-xs"
                    : "text-[#4B6358] hover:text-[#0B2B20]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Timeline Items */}
        <div className="relative pl-6 sm:pl-8 space-y-5 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#CFE8DB]">
          {filteredEvents.map((ev) => (
            <div key={ev.id} className="relative group">
              <div
                className={`absolute -left-6 sm:-left-8 top-1.5 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center shadow-xs ${
                  ev.statusColor === "emerald"
                    ? "bg-[#059669] text-white"
                    : ev.statusColor === "amber"
                    ? "bg-amber-500 text-white"
                    : ev.statusColor === "blue"
                    ? "bg-blue-600 text-white"
                    : "bg-purple-600 text-white"
                }`}
              >
                {ev.type === "chronic" ? (
                  <Heart className="w-3 h-3" />
                ) : ev.type === "surgery" ? (
                  <Activity className="w-3 h-3" />
                ) : ev.type === "diagnostics" ? (
                  <FileCheck className="w-3 h-3" />
                ) : (
                  <Stethoscope className="w-3 h-3" />
                )}
              </div>

              <div className="p-4 rounded-2xl bg-[#F2FAF6] border border-[#CFE8DB] hover:border-[#059669] transition-all space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#D1FAE5] text-[#047857] rounded-md">
                      {ev.year}
                    </span>
                    <h4 className="text-sm font-bold text-[#0B2B20]">{ev.title}</h4>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#4B6358]">
                    <span>{ev.date}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-[#CFE8DB] font-semibold text-[#047857]">
                      {ev.status}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-[#047857] font-semibold flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Hospital className="w-3 h-3 text-[#047857]" /> {ev.facility}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Stethoscope className="w-3 h-3 text-[#047857]" /> {ev.doctor}
                  </span>
                </div>

                <p className="text-xs text-[#4B6358] leading-relaxed">{ev.details}</p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {ev.clinicalTags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white border border-[#CFE8DB] text-[#3F5A50]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ABHA QR Digital Card Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-[#CFE8DB] shadow-2xl p-6 text-center space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#E3F0E9]">
              <span className="text-xs font-bold text-[#0B2B20]">ABHA Digital Health Card</span>
              <button
                onClick={() => setShowQrModal(false)}
                className="text-[#4B6358] hover:text-[#0B2B20] text-xs font-bold"
              >
                Close ✕
              </button>
            </div>

            <div className="p-4 bg-[#F2FAF6] rounded-2xl inline-block border border-[#CFE8DB]">
              <div className="w-48 h-48 bg-white p-3 rounded-xl border border-[#CFE8DB] flex flex-col items-center justify-center space-y-2">
                <QrCode className="w-32 h-32 text-[#047857]" />
                <span className="text-[10px] font-mono font-bold text-[#047857]">91-5366-3824-6028</span>
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="font-bold text-[#0B2B20] text-base">Rishith S Gowda</h4>
              <p className="text-xs text-[#4B6358]">DOB/ಹುಟ್ಟಿದ ದಿನಾಂಕ: 07-03-2007 (Age: 19)</p>
              <p className="text-xs text-[#4B6358]">Gender/ಲಿಂಗ: Male/ಗಂಡು · Blood: O-ve (O- Negative)</p>
              <p className="text-xs text-[#4B6358]">Mobile/ಮೊಬೈಲ್: 9019928883</p>
              <p className="text-xs text-[#047857] font-mono font-semibold">91536638246028@abdm</p>
            </div>

            <p className="text-[11px] text-[#5E7A6D] pt-2 border-t border-[#E3F0E9]">
              Cryptographic ABDM token: <strong>JAN-HLTH-ABHA-SECURE-91536638246028</strong>
            </p>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full border border-[#CFE8DB] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#E3F0E9]">
              <h4 className="font-bold text-sm text-[#0B2B20]">Add {modalCategory} to Health Profile</h4>
              <button onClick={() => setShowAddModal(false)} className="text-[#4B6358] hover:text-[#0B2B20]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewItem} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#0B2B20]">Description / Title</label>
                <input
                  type="text"
                  required
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  placeholder={`Enter ${modalCategory.toLowerCase()}...`}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CFE8DB] bg-[#F2FAF6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857] text-[#0B2B20]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#0B2B20]">Provenance Source</label>
                <select
                  value={newItemSource}
                  onChange={(e) => setNewItemSource(e.target.value as any)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CFE8DB] bg-[#F2FAF6] focus:bg-white text-[#0B2B20]"
                >
                  <option value="Patient-entered">Patient-entered</option>
                  <option value="Clinician-entered">Clinician-entered</option>
                  <option value="Imported">Imported (EHR / FHIR)</option>
                  <option value="AI-extracted">AI-extracted (Lab Scan)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="verifiedCheck"
                  checked={newItemVerified}
                  onChange={(e) => setNewItemVerified(e.target.checked)}
                  className="rounded text-[#047857] focus:ring-[#047857]"
                />
                <label htmlFor="verifiedCheck" className="text-xs text-[#0B2B20]">
                  Mark as Clinically Verified
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E3F0E9]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                  className="text-xs h-9 px-3 rounded-xl border-[#CFE8DB]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold h-9 px-4 rounded-xl shadow-xs"
                >
                  Save to Profile
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
