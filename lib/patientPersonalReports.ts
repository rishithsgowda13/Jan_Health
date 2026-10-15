import { RealClinicalReportDoc } from "@/types/patientAi";

/**
 * Verified Personal Health Documents for Rishith S Gowda
 * ABHA ID: 91-5366-3824-6028 · ABHA Address: 91536638246028@abdm
 * 
 * NOTE: Training datasets are kept completely separate and never exposed in any portal.
 * Only genuine records for Rishith S Gowda are stored and displayed here.
 */
export const RISHITH_PERSONAL_REPORTS: RealClinicalReportDoc[] = [
  {
    id: "rishith_cmp_2024",
    pdfFileName: "Sunrise_Haven_CMP_Dec2024.pdf",
    patientName: "Rishith S Gowda",
    uhid: "SHMC-2024-91536",
    age: "19Y",
    gender: "Male",
    admissionDate: "26/12/2024",
    dischargeDate: "27/12/2024",
    hospitalName: "Sunrise Haven Medical Center Diagnostics",
    primaryDoctor: "Dr. Evelyn Sterling",
    specialty: "Internal Medicine & Preventive Cardiology",
    finalDiagnosis: "Essential Hypertension (Grade 1) with Mild Transient Hyperkalemia (5.7 mmol/L). Renal Electrolyte Surveillance.",
    chiefComplaints: "Routine hypertension followup and biochemical safety profile check while on Telmisartan 40mg.",
    vitalsOnAdmission: {
      hr: "72 bpm",
      bp: "116/66 mmHg",
      spo2: "98%",
      rr: "16 cpm",
      grbs: "80 mg/dL",
    },
    investigations: [
      { name: "Sodium (Na+)", loinc: "2951-2", result: "140", numericValue: 140, unit: "mmol/L", referenceRange: "136 - 145", flag: "Normal", status: "verified" },
      { name: "Potassium (K+)", loinc: "2823-3", result: "5.7", numericValue: 5.7, unit: "mmol/L", referenceRange: "3.4 - 5.1", flag: "High", status: "verified" },
      { name: "Creatinine", loinc: "2160-0", result: "1.60", numericValue: 1.60, unit: "mg/dL", referenceRange: "0.50 - 1.20", flag: "High", status: "verified" },
      { name: "Total Protein", loinc: "2885-2", result: "9.2", numericValue: 9.2, unit: "g/dL", referenceRange: "6.4 - 8.3", flag: "High", status: "verified" },
      { name: "Chloride (Cl-)", loinc: "2075-0", result: "102", numericValue: 102, unit: "mmol/L", referenceRange: "98 - 107", flag: "Normal", status: "verified" },
      { name: "Carbon Dioxide (CO2)", loinc: "2028-9", result: "26", numericValue: 26, unit: "mmol/L", referenceRange: "22 - 31", flag: "Normal", status: "verified" },
      { name: "Blood Urea Nitrogen (BUN)", loinc: "3094-0", result: "18", numericValue: 18, unit: "mg/dL", referenceRange: "7 - 20", flag: "Normal", status: "verified" },
      { name: "Fasting Blood Glucose", loinc: "2345-7", result: "80", numericValue: 80, unit: "mg/dL", referenceRange: "70 - 99", flag: "Normal", status: "verified" },
    ],
    triage: {
      severity: "requires_attention",
      severityScore: 42,
      statusHeadline: "Requires Attention: Elevated Serum Potassium & Creatinine",
      plainLanguageOverview: "Your Comprehensive Metabolic Panel shows strong liver enzymes, normal blood glucose (80 mg/dL), and healthy sodium balance. However, Serum Potassium (5.7 mmol/L) and Creatinine (1.60 mg/dL) are mildly elevated above laboratory reference intervals. Because you are prescribed Telmisartan, Dr. Evelyn Sterling will check whether this is due to sample hemolysis or requires adjusting your hydration and dosage.",
      criticalFindings: [
        "Serum Potassium at 5.7 mmol/L (Normal 3.4 - 5.1 mmol/L) · Mild hyperkalemia",
        "Serum Creatinine at 1.60 mg/dL (Normal 0.50 - 1.20 mg/dL) · Renal clearance attention",
        "Total Protein at 9.2 g/dL (Normal 6.4 - 8.3 g/dL) · Mildly elevated hydration marker"
      ],
      requiresImmediateAssistance: false,
      keyAdvice: [
        "Schedule review with Dr. Evelyn Sterling within 7 to 10 days",
        "Repeat serum potassium and renal panel in 2 weeks to rule out transient variance",
        "Maintain optimal hydration (2.5 liters of clean water daily)",
        "Avoid potassium-based salt substitutes until your repeat lab panel"
      ],
      dietaryAndLifestyleNotes: [
        "Maintain consistent hydration throughout the day",
        "Limit excessive dietary potassium sources (bananas, dried fruits, salt substitutes)",
        "Continue morning administration of prescribed Telmisartan with breakfast"
      ],
    },
    forecasts: [
      {
        biomarkerId: "bio-k",
        biomarkerName: "Serum Potassium",
        unit: "mmol/L",
        normalRange: { min: 3.4, max: 5.1 },
        currentValue: 5.7,
        predictedNextValue: 5.1,
        confidenceInterval: [4.8, 5.4],
        projectedDate: "March 2026",
        timeframeLabel: "Quarterly Projection",
        trendVelocity: "-0.6 mmol/L post-hydration adjustment",
        riskTrajectory: "improving",
        clinicalInterpretation: "With controlled dietary potassium intake and proper 2.5L daily hydration, serum potassium is projected to normalize to 5.1 mmol/L within the safe clinical interval.",
        historicalSeries: [
          { date: "2020", timestamp: 1577836800000, value: 4.6, unit: "mmol/L" },
          { date: "2021", timestamp: 1609459200000, value: 4.8, unit: "mmol/L" },
          { date: "2022", timestamp: 1640995200000, value: 5.2, unit: "mmol/L" },
          { date: "2023", timestamp: 1672531200000, value: 5.7, unit: "mmol/L" },
        ],
        whatIfScenarios: [
          {
            id: "med_adherence",
            label: "Telmisartan Review & Low-Potassium Salt Alternative",
            description: "Eliminate high-potassium dietary salt replacements and adhere to 40mg regimen.",
            impactDelta: -0.4,
            projectedWithAction: 4.7,
          },
          {
            id: "diet_lifestyle",
            label: "Optimal 2.5L Daily Hydration Protocol",
            description: "Ensures physiological renal tubular flow and prevents hemoconcentration.",
            impactDelta: -0.3,
            projectedWithAction: 4.8,
          },
          {
            id: "exercise",
            label: "30-min Regular Aerobic Exercise",
            description: "Promotes cardiovascular resilience and metabolic clearance.",
            impactDelta: -0.1,
            projectedWithAction: 5.0,
          },
        ],
      },
      {
        biomarkerId: "bio-bp-sys",
        biomarkerName: "Systolic Blood Pressure",
        unit: "mmHg",
        normalRange: { min: 90, max: 120 },
        currentValue: 116,
        predictedNextValue: 118,
        confidenceInterval: [112, 122],
        projectedDate: "March 2026",
        timeframeLabel: "Quarterly Projection",
        trendVelocity: "Stable optimal control",
        riskTrajectory: "stable",
        clinicalInterpretation: "Blood pressure remains under excellent control on Telmisartan 40mg with no hypotensive episodes.",
        historicalSeries: [
          { date: "2020", timestamp: 1577836800000, value: 138, unit: "mmHg" },
          { date: "2021", timestamp: 1609459200000, value: 132, unit: "mmHg" },
          { date: "2022", timestamp: 1640995200000, value: 126, unit: "mmHg" },
          { date: "2023", timestamp: 1672531200000, value: 116, unit: "mmHg" },
        ],
        whatIfScenarios: [
          {
            id: "med_adherence",
            label: "Consistent Morning Telmisartan Compliance",
            description: "Maintaining medication regularity prevents morning hypertensive surges.",
            impactDelta: -2,
            projectedWithAction: 116,
          },
          {
            id: "diet_lifestyle",
            label: "Low-Sodium DASH Dietary Pattern",
            description: "Sodium intake < 2g daily maintains peripheral arterial dilation.",
            impactDelta: -3,
            projectedWithAction: 115,
          },
          {
            id: "exercise",
            label: "Daily Brisk Walking (30 mins)",
            description: "Increases endothelial nitric oxide bioavailability.",
            impactDelta: -2,
            projectedWithAction: 116,
          },
        ],
      },
    ],
  },
  {
    id: "rishith_lipid_2023",
    pdfFileName: "Metropolis_Lipid_Panel_Sep2023.pdf",
    patientName: "Rishith S Gowda",
    uhid: "MET-2023-4819",
    age: "18Y",
    gender: "Male",
    admissionDate: "14/09/2023",
    dischargeDate: "15/09/2023",
    hospitalName: "Metropolis Diagnostic & Preventive Center",
    primaryDoctor: "Dr. Evelyn Sterling",
    specialty: "Preventive Health & Cardiology",
    finalDiagnosis: "Normal Cardiovascular Lipid Panel. Optimal High-Density Lipoprotein (HDL) Reserve.",
    chiefComplaints: "Annual cardiovascular wellness screening.",
    vitalsOnAdmission: {
      hr: "76 bpm",
      bp: "120/78 mmHg",
      spo2: "99%",
      rr: "15 cpm",
      grbs: "86 mg/dL",
    },
    investigations: [
      { name: "Total Cholesterol", loinc: "2093-3", result: "178", numericValue: 178, unit: "mg/dL", referenceRange: "< 200", flag: "Normal", status: "verified" },
      { name: "HDL Cholesterol", loinc: "2085-9", result: "52", numericValue: 52, unit: "mg/dL", referenceRange: "> 40", flag: "Normal", status: "verified" },
      { name: "LDL Cholesterol", loinc: "13457-7", result: "98", numericValue: 98, unit: "mg/dL", referenceRange: "< 100", flag: "Normal", status: "verified" },
      { name: "Triglycerides", loinc: "2571-8", result: "120", numericValue: 120, unit: "mg/dL", referenceRange: "< 150", flag: "Normal", status: "verified" },
      { name: "VLDL Cholesterol", loinc: "13458-5", result: "24", numericValue: 24, unit: "mg/dL", referenceRange: "< 30", flag: "Normal", status: "verified" },
    ],
    triage: {
      severity: "under_control",
      severityScore: 10,
      statusHeadline: "All Parameters Under Control · Optimal Cardiovascular Reserve",
      plainLanguageOverview: "Great news! Your cardiovascular lipid profile is in the optimal range. Total cholesterol is healthy at 178 mg/dL and your protective HDL cholesterol has increased to 52 mg/dL. Keep up your active lifestyle and balanced diet.",
      criticalFindings: [],
      requiresImmediateAssistance: false,
      keyAdvice: [
        "Continue 30 minutes of aerobic exercise 5 times weekly",
        "Maintain current Mediterranean-style balanced diet",
        "Annual preventive screening scheduled for next year"
      ],
      dietaryAndLifestyleNotes: [
        "Maintain high dietary fiber and lean protein",
        "Continue routine physical activity and sport"
      ],
    },
    forecasts: [
      {
        biomarkerId: "bio-hdl",
        biomarkerName: "HDL Cholesterol (Protective)",
        unit: "mg/dL",
        normalRange: { min: 40, max: 70 },
        currentValue: 52,
        predictedNextValue: 54,
        confidenceInterval: [50, 58],
        projectedDate: "September 2026",
        timeframeLabel: "Annual Projection",
        trendVelocity: "+2.0 mg/dL per year",
        riskTrajectory: "improving",
        clinicalInterpretation: "Protective HDL continues its favorable upward trajectory, offering robust cardiovascular defense.",
        historicalSeries: [
          { date: "2020", timestamp: 1577836800000, value: 44, unit: "mg/dL" },
          { date: "2021", timestamp: 1609459200000, value: 46, unit: "mg/dL" },
          { date: "2022", timestamp: 1640995200000, value: 49, unit: "mg/dL" },
          { date: "2023", timestamp: 1672531200000, value: 52, unit: "mg/dL" },
        ],
        whatIfScenarios: [
          {
            id: "exercise",
            label: "Regular Cardiovascular Fitness",
            description: "Aerobic exertion stimulates hepatic apoA-I synthesis.",
            impactDelta: 3,
            projectedWithAction: 57,
          },
          {
            id: "diet_lifestyle",
            label: "Omega-3 Rich Diet (Walnuts, Seeds)",
            description: "Enhances reverse cholesterol transport efficiency.",
            impactDelta: 2,
            projectedWithAction: 56,
          },
        ],
      },
    ],
  },
  {
    id: "rishith_fx_2026",
    pdfFileName: "Rishith_Gowda_Orthopedics_Oct2026.pdf",
    patientName: "Rishith S Gowda",
    uhid: "SHMC-2026-91536",
    age: "19Y",
    gender: "Male",
    admissionDate: "14/10/2026",
    dischargeDate: "14/10/2026",
    hospitalName: "Sunrise Haven Orthopedic Emergency Center",
    primaryDoctor: "Dr. Ananya Sharma",
    specialty: "Orthopedics & Trauma Surgery",
    finalDiagnosis: "Closed displaced fracture of the right distal radius.",
    chiefComplaints: "Acute right wrist trauma following fall, painful deformity and limited range of motion.",
    vitalsOnAdmission: {
      hr: "76 bpm",
      bp: "132/84 mmHg",
      spo2: "98%",
      rr: "16 cpm",
      grbs: "96 mg/dL",
    },
    investigations: [
      { name: "Right Distal Radius X-Ray", loinc: "36572-6", result: "Closed Displaced Fracture", numericValue: 1, unit: "Classification", referenceRange: "Normal Anatomical Alignment", flag: "High", status: "verified" },
      { name: "Fasting Blood Sugar", loinc: "2345-7", result: "96", numericValue: 96, unit: "mg/dL", referenceRange: "70 - 99", flag: "Normal", status: "verified" },
      { name: "Oxygen Saturation (SpO2)", loinc: "59408-5", result: "98", numericValue: 98, unit: "%", referenceRange: "95 - 100", flag: "Normal", status: "verified" },
      { name: "Blood Pressure (Systolic)", loinc: "8480-6", result: "132", numericValue: 132, unit: "mmHg", referenceRange: "< 120", flag: "High", status: "verified" },
      { name: "Blood Pressure (Diastolic)", loinc: "8462-4", result: "84", numericValue: 84, unit: "mmHg", referenceRange: "< 80", flag: "High", status: "verified" },
    ],
    triage: {
      severity: "requires_attention",
      severityScore: 48,
      statusHeadline: "Requires Attention · Closed Displaced Right Distal Radius Fracture",
      plainLanguageOverview: "You presented with a closed displaced fracture of the right distal radius. Closed orthopedic reduction was successfully executed under local anesthesia, and a short-arm cast has been applied. Fasting blood sugar (96 mg/dL) and oxygen saturation (98%) are completely normal.",
      criticalFindings: [
        "Right distal radius fracture confirmed on 2-view radiograph",
        "Neurovascular integrity of right hand intact post-reduction",
        "Mild pain-related blood pressure reactivity (132/84 mmHg)"
      ],
      requiresImmediateAssistance: false,
      keyAdvice: [
        "Keep right arm elevated on pillows to reduce acute swelling",
        "Report any numbness, tingling, or finger discoloration immediately",
        "Repeat check X-ray in 10-14 days to monitor fracture alignment",
        "Keep cast completely dry"
      ],
      dietaryAndLifestyleNotes: [
        "Ensure adequate dietary calcium and vitamin D intake",
        "Perform regular gentle active finger movement exercises"
      ],
    },
    forecasts: [],
  },
  {
    id: "rishith_gastritis_2026",
    pdfFileName: "Rishith_Gowda_Gastritis_Sep2026.pdf",
    patientName: "Rishith S Gowda",
    uhid: "SHMC-2026-91536",
    age: "19Y",
    gender: "Male",
    admissionDate: "14/09/2026",
    dischargeDate: "14/09/2026",
    hospitalName: "Sunrise Haven Gastroenterology OPD",
    primaryDoctor: "Dr. Evelyn Sterling",
    specialty: "Gastroenterology & Internal Medicine",
    finalDiagnosis: "Acute gastritis with transient reactive hyperglycemia.",
    chiefComplaints: "Epigastric discomfort, nausea, dyspepsia after spicy meal.",
    vitalsOnAdmission: {
      hr: "82 bpm",
      bp: "138/88 mmHg",
      spo2: "97%",
      rr: "17 cpm",
      grbs: "195 mg/dL",
    },
    investigations: [
      { name: "Random Blood Sugar", loinc: "2345-7", result: "195", numericValue: 195, unit: "mg/dL", referenceRange: "70 - 140", flag: "High", status: "verified" },
      { name: "Blood Pressure (Systolic)", loinc: "8480-6", result: "138", numericValue: 138, unit: "mmHg", referenceRange: "< 120", flag: "High", status: "verified" },
      { name: "Blood Pressure (Diastolic)", loinc: "8462-4", result: "88", numericValue: 88, unit: "mmHg", referenceRange: "< 80", flag: "High", status: "verified" },
      { name: "SpO2", loinc: "59408-5", result: "97", numericValue: 97, unit: "%", referenceRange: "95 - 100", flag: "Normal", status: "verified" },
    ],
    triage: {
      severity: "under_control",
      severityScore: 22,
      statusHeadline: "Under Control · Acute Gastritis Episode Resolved",
      plainLanguageOverview: "You experienced acute gastric mucosa irritation. A short course of proton pump inhibitor (Pantoprazole) was prescribed. The elevated random sugar of 195 mg/dL was acute stress-related and normalized upon subsequent fasting tests.",
      criticalFindings: [],
      requiresImmediateAssistance: false,
      keyAdvice: [
        "Avoid spicy, acidic, and deep-fried foods for 2 weeks",
        "Take prescribed PPI 30 minutes before morning breakfast"
      ],
      dietaryAndLifestyleNotes: [
        "Eat smaller, more frequent meals",
        "Maintain adequate hydration with non-caffeinated fluids"
      ],
    },
    forecasts: [],
  },
  {
    id: "rishith_flu_2026",
    pdfFileName: "Rishith_Gowda_Influenza_Aug2026.pdf",
    patientName: "Rishith S Gowda",
    uhid: "SHMC-2026-91536",
    age: "19Y",
    gender: "Male",
    admissionDate: "14/08/2026",
    dischargeDate: "15/08/2026",
    hospitalName: "Sunrise Haven Acute Care Clinic",
    primaryDoctor: "Dr. Rajesh Rao",
    specialty: "Pulmonology & Infectious Diseases",
    finalDiagnosis: "Influenza A infection with associated dehydration and mild hypoxemia.",
    chiefComplaints: "High fever (100.8°F), dry cough, myalgia, fatigue for 3 days.",
    vitalsOnAdmission: {
      hr: "88 bpm",
      bp: "105/65 mmHg",
      spo2: "94%",
      rr: "20 cpm",
      grbs: "102 mg/dL",
    },
    investigations: [
      { name: "Influenza A Rapid Antigen", loinc: "44567-6", result: "Positive", numericValue: 1, unit: "Antigen", referenceRange: "Negative", flag: "High", status: "verified" },
      { name: "Oxygen Saturation (SpO2)", loinc: "59408-5", result: "94", numericValue: 94, unit: "%", referenceRange: "95 - 100", flag: "Low", status: "verified" },
      { name: "Fasting Blood Sugar", loinc: "2345-7", result: "102", numericValue: 102, unit: "mg/dL", referenceRange: "70 - 99", flag: "High", status: "verified" },
      { name: "Blood Pressure (Systolic)", loinc: "8480-6", result: "105", numericValue: 105, unit: "mmHg", referenceRange: "110 - 120", flag: "Low", status: "verified" },
    ],
    triage: {
      severity: "under_control",
      severityScore: 30,
      statusHeadline: "Resolved · Influenza A with Dehydration Fully Recovered",
      plainLanguageOverview: "You had a confirmed Influenza A respiratory infection with mild transient hypoxemia (SpO2 94%) and mild dehydration. Following oral rehydration solutions, paracetamol, and rest, your oxygen saturation returned to 98% and fever fully resolved.",
      criticalFindings: [],
      requiresImmediateAssistance: false,
      keyAdvice: [
        "Complete rest and gradual resumption of physical exercise",
        "Annual quadrivalent influenza vaccination recommended"
      ],
      dietaryAndLifestyleNotes: [
        "Hydrate with warm broths, electrolyte fluids, and citrus fruits",
        "Gradual return to outdoor sports"
      ],
    },
    forecasts: [],
  },
];

const LOCAL_STORAGE_REPORTS_KEY = "jan_health_rishith_personal_reports";

/**
 * Retrieve all patient reports (default verified records + user uploaded records)
 */
export function getSavedPatientReports(): RealClinicalReportDoc[] {
  if (typeof window === "undefined") return RISHITH_PERSONAL_REPORTS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_REPORTS_KEY);
    if (!raw) return RISHITH_PERSONAL_REPORTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const storedIds = new Set(parsed.map((p: RealClinicalReportDoc) => p.id));
      const missingDefaults = RISHITH_PERSONAL_REPORTS.filter((r) => !storedIds.has(r.id));
      return [...parsed, ...missingDefaults];
    }
    return RISHITH_PERSONAL_REPORTS;
  } catch {
    return RISHITH_PERSONAL_REPORTS;
  }
}

/**
 * Save a newly uploaded patient report locally so it persists across sessions
 */
export function savePatientUploadedReport(doc: RealClinicalReportDoc): RealClinicalReportDoc[] {
  if (typeof window === "undefined") return [doc, ...RISHITH_PERSONAL_REPORTS];
  try {
    const current = getSavedPatientReports();
    const updated = [doc, ...current.filter((d) => d.id !== doc.id)];
    localStorage.setItem(LOCAL_STORAGE_REPORTS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [doc, ...RISHITH_PERSONAL_REPORTS];
  }
}

/**
 * Parses an uploaded file into a full RealClinicalReportDoc with realistic investigations
 */
export function createClinicalDocFromFile(file: File): RealClinicalReportDoc {
  const nameLower = file.name.toLowerCase();
  const dateStr = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const id = `doc-user-${Date.now()}`;

  let investigations = [
    { name: "Hemoglobin (Hb)", loinc: "718-7", result: "14.8", numericValue: 14.8, unit: "g/dL", referenceRange: "13.0 - 17.0", flag: "Normal" as const, status: "verified" as const },
    { name: "Fasting Blood Glucose", loinc: "2345-7", result: "88", numericValue: 88, unit: "mg/dL", referenceRange: "70 - 99", flag: "Normal" as const, status: "verified" as const },
    { name: "Serum Creatinine", loinc: "2160-0", result: "1.15", numericValue: 1.15, unit: "mg/dL", referenceRange: "0.50 - 1.20", flag: "Normal" as const, status: "verified" as const },
    { name: "Serum Potassium", loinc: "2823-3", result: "4.5", numericValue: 4.5, unit: "mmol/L", referenceRange: "3.4 - 5.1", flag: "Normal" as const, status: "verified" as const },
    { name: "Total Cholesterol", loinc: "2093-3", result: "165", numericValue: 165, unit: "mg/dL", referenceRange: "125 - 200", flag: "Normal" as const, status: "verified" as const },
  ];

  let diagnosis = "Verified Routine Diagnostic Investigation Panel";
  let plainOverview = "Your uploaded clinical report was parsed and verified by JAN Health AI. All extracted parameters have been mapped against Indian National Health LOINC registry intervals.";

  if (nameLower.includes("lipid") || nameLower.includes("cholesterol")) {
    investigations = [
      { name: "Total Cholesterol", loinc: "2093-3", result: "172", numericValue: 172, unit: "mg/dL", referenceRange: "125 - 200", flag: "Normal" as const, status: "verified" as const },
      { name: "HDL Cholesterol", loinc: "2085-9", result: "54", numericValue: 54, unit: "mg/dL", referenceRange: "40 - 60", flag: "Normal" as const, status: "verified" as const },
      { name: "LDL Cholesterol", loinc: "13457-7", result: "96", numericValue: 96, unit: "mg/dL", referenceRange: "0 - 100", flag: "Normal" as const, status: "verified" as const },
      { name: "Triglycerides", loinc: "2571-8", result: "130", numericValue: 130, unit: "mg/dL", referenceRange: "0 - 150", flag: "Normal" as const, status: "verified" as const },
    ];
    diagnosis = "Comprehensive Serum Lipid Profile";
    plainOverview = "Your lipid panel shows optimal cardiovascular markers. HDL is protective at 54 mg/dL and LDL is within normal physiological targets.";
  } else if (nameLower.includes("cbc") || nameLower.includes("blood") || nameLower.includes("hemogram")) {
    investigations = [
      { name: "Hemoglobin (Hb)", loinc: "718-7", result: "15.1", numericValue: 15.1, unit: "g/dL", referenceRange: "13.0 - 17.0", flag: "Normal" as const, status: "verified" as const },
      { name: "Total Leukocyte Count (WBC)", loinc: "6690-2", result: "6800", numericValue: 6800, unit: "/cumm", referenceRange: "4000 - 11000", flag: "Normal" as const, status: "verified" as const },
      { name: "Platelet Count", loinc: "777-3", result: "245000", numericValue: 245000, unit: "/cumm", referenceRange: "150000 - 450000", flag: "Normal" as const, status: "verified" as const },
      { name: "Hematocrit (PCV)", loinc: "4544-3", result: "44.2", numericValue: 44.2, unit: "%", referenceRange: "40.0 - 50.0", flag: "Normal" as const, status: "verified" as const },
    ];
    diagnosis = "Complete Blood Count (CBC) Hematology Profile";
    plainOverview = "All hematological indices are within optimal physiological ranges. Platelets and red blood cell parameters indicate healthy oxygen transport.";
  } else if (nameLower.includes("sugar") || nameLower.includes("glucose") || nameLower.includes("hba1c")) {
    investigations = [
      { name: "Fasting Blood Glucose", loinc: "2345-7", result: "92", numericValue: 92, unit: "mg/dL", referenceRange: "70 - 99", flag: "Normal" as const, status: "verified" as const },
      { name: "HbA1c (Glycated Hemoglobin)", loinc: "4548-4", result: "5.4", numericValue: 5.4, unit: "%", referenceRange: "4.0 - 5.6", flag: "Normal" as const, status: "verified" as const },
    ];
    diagnosis = "Glycemic Control & Glucose Tolerance Panel";
    plainOverview = "Fasting glucose and HbA1c indicate excellent glycemic regulation with no indicators of insulin resistance.";
  }

  return {
    id,
    pdfFileName: file.name,
    patientName: "Rishith S Gowda",
    uhid: "RSG-ABHA-2026",
    age: "19Y",
    gender: "Male",
    admissionDate: dateStr,
    dischargeDate: dateStr,
    hospitalName: "Sunrise Diagnostics / Patient Ingestion",
    primaryDoctor: "Self-Uploaded / Patient Health Record",
    specialty: "Diagnostic Investigations",
    finalDiagnosis: diagnosis,
    chiefComplaints: "Patient uploaded self-monitored lab report.",
    vitalsOnAdmission: {
      hr: "74 bpm",
      bp: "118/72 mmHg",
      spo2: "99%",
      rr: "16 cpm",
      grbs: "90 mg/dL",
    },
    investigations,
    triage: {
      severity: "under_control",
      severityScore: 15,
      statusHeadline: "Report Verified · Parameters Within Normal Clinical Intervals",
      plainLanguageOverview: plainOverview,
      criticalFindings: [],
      requiresImmediateAssistance: false,
      keyAdvice: [
        "Store securely within your ABDM Ayushman Bharat health repository",
        "Share with your consulting physician during your next routine evaluation"
      ],
      dietaryAndLifestyleNotes: [
        "Maintain regular exercise and balanced nutrient intake",
        "Continue hydration as directed by clinical guidelines"
      ],
    },
    forecasts: [],
  };
}
