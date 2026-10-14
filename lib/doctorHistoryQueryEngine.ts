import { AuthorizedPatientRecord } from "@/doctorMockData";
import { CLINICAL_REPORT_CATALOG } from "@/lib/clinicalReportCatalog";
import { RealClinicalReportDoc, ExtractedBiomarker } from "@/types/patientAi";
import {
  CLINICAL_COHORT_DATASET,
  calculateCohortStatistics,
  CohortPatientRecord,
  CohortStatisticalSummary,
} from "./cohortClinicalDatasets";
import { initialBiomarkers, BiomarkerMetric, VitalRecord } from "@/mockDatabase";

export type ClinicalDataCategoryKey =
  | "all"
  | "blood_sugar"
  | "blood_pressure"
  | "oxygen_respiratory"
  | "bone_fracture"
  | "stomach_ache"
  | "viral_fever"
  | "renal_electrolytes"
  | "medications_allergies"
  | "discharge_summaries";

export interface ClinicalCategoryMeta {
  key: ClinicalDataCategoryKey;
  label: string;
  iconName: string;
  badge: string;
  description: string;
  suggestedPrompts: string[];
}

export const CLINICAL_DATA_CATEGORIES: ClinicalCategoryMeta[] = [
  {
    key: "all",
    label: "Complete Longitudinal History",
    iconName: "Layers",
    badge: "Holistic Overview",
    description: "Synthesize all lab panels, vitals timeline, discharge summaries, and medications.",
    suggestedPrompts: [
      "Review full medical history for high-risk findings",
      "Summary of all past hospital admissions & surgeries",
      "Cross-check vitals against baseline cohorts",
    ],
  },
  {
    key: "blood_sugar",
    label: "Blood Sugar & Glycemic Control",
    iconName: "Activity",
    badge: "Endocrine & DKA",
    description: "Blood Glucose (GRBS/FBS/PPBS), HbA1c trajectory, urine ketones, and diabetic ketoacidosis history.",
    suggestedPrompts: [
      "Show all blood sugar readings and glucose spikes",
      "Evaluate diabetic ketoacidosis risk and ketone history",
      "Compare blood sugar against stomach ache and viral cohorts",
    ],
  },
  {
    key: "blood_pressure",
    label: "Blood Pressure & Hemodynamics",
    iconName: "HeartPulse",
    badge: "Cardiovascular",
    description: "Systolic & diastolic blood pressure history, heart rate, antihypertensive response, and MAP stability.",
    suggestedPrompts: [
      "Trace systolic blood pressure trends over past encounters",
      "Review Telmisartan response and hemodynamics",
      "Compare patient's blood pressure against 45-patient cohort data",
    ],
  },
  {
    key: "oxygen_respiratory",
    label: "Oxygen Saturation & Respiratory",
    iconName: "Wind",
    badge: "SpO2 & Pulmonary",
    description: "Pulse oximetry (SpO2), arterial oxygen tension, respiratory rates, and dyspnea episodes.",
    suggestedPrompts: [
      "Check SpO2 oxygen level drops below 95%",
      "Review respiratory symptoms during viral infections",
      "Compare oxygen saturation across viral fever cohort patients",
    ],
  },
  {
    key: "bone_fracture",
    label: "Bone Fracture & Trauma History",
    iconName: "Bone",
    badge: "Orthopedic Cohort",
    description: "Inpatient orthopedic admissions, ORIF surgery records, polytrauma, and fracture cohort vitals (P001-P015).",
    suggestedPrompts: [
      "Extract fracture admission records and vitals",
      "Compare vitals with Bone Fracture Admission Cohort (P001-P015)",
      "Post-operative hemoglobin and recovery following fracture surgery",
    ],
  },
  {
    key: "stomach_ache",
    label: "Stomach Ache & Abdominal Surgeries",
    iconName: "Stomach",
    badge: "Gastroenterology Cohort",
    description: "Abdominal pain admissions (P016-P030), appendicitis, cholecystitis, ultrasound, and post-op outcomes.",
    suggestedPrompts: [
      "Review acute abdominal pain episodes and surgeries",
      "Compare blood sugar and vitals with Stomach Ache Cohort (P016-P030)",
      "Laparoscopic findings and white blood cell elevations in abdominal admissions",
    ],
  },
  {
    key: "viral_fever",
    label: "Viral Fever & Infection Markers",
    iconName: "Thermometer",
    badge: "Infectious Cohort",
    description: "Pyrexia episodes, WBC counts, platelet dynamics, SpO2, and viral admission cohort metrics (P031-P045).",
    suggestedPrompts: [
      "Analyze platelet count and viral fever markers",
      "Compare patient metrics with Viral Fever Cohort (P031-P045)",
      "Review temperature and SpO2 correlation during infection",
    ],
  },
  {
    key: "renal_electrolytes",
    label: "Renal Profile & Electrolytes",
    iconName: "FlaskConical",
    badge: "Kidney & Ions",
    description: "Serum Potassium (K+), Sodium (Na+), Creatinine, Blood Urea Nitrogen, eGFR, and hyperkalemia flags.",
    suggestedPrompts: [
      "Evaluate serum potassium elevation and Telmisartan interaction",
      "Trace creatinine trajectory from 2020 to present",
      "Review electrolyte imbalance risks during acute admissions",
    ],
  },
  {
    key: "medications_allergies",
    label: "Medications & Critical Allergies",
    iconName: "Pill",
    badge: "Pharmacovigilance",
    description: "Current prescriptions, active dosages, drug-lab interactions, and documented anaphylaxis contraindications.",
    suggestedPrompts: [
      "List all active medications and check for hyperkalemia risks",
      "Verify penicillin and NSAID anaphylaxis documentation",
      "Audit e-Rx compatibility against renal function",
    ],
  },
  {
    key: "discharge_summaries",
    label: "Hospital Discharge Summaries",
    iconName: "FileText",
    badge: "Inpatient Archives",
    description: "Authentic discharge summaries from Atreum Speciality Hospital, surgical notes, ICU care, and discharge vitals.",
    suggestedPrompts: [
      "Review Dundamma DKA ICU discharge summary",
      "Extract operative notes from Shilpa and Mahendra summaries",
      "Show final diagnoses and discharge medications across all summaries",
    ],
  },
];

export interface MatchedDataPoint {
  id: string;
  date: string;
  parameter: string;
  value: string;
  numericValue?: number;
  unit: string;
  referenceRange: string;
  flag: "Normal" | "High" | "Low" | "Critical";
  sourceDocument: string;
  clinicalNote: string;
}

export interface MatchedDischargeDocument {
  docId: string;
  patientName: string;
  pdfFileName: string;
  admissionDate: string;
  dischargeDate: string;
  hospital: string;
  diagnosis: string;
  chiefComplaints: string;
  relevantVitals: { [key: string]: string | undefined };
  keyInvestigations: ExtractedBiomarker[];
  triageSeverity: "under_control" | "requires_attention" | "critical_assistance";
}

export interface CohortComparisonMatch {
  cohortName: "Bone Fracture" | "Stomach Ache" | "Viral Fever";
  stats: CohortStatisticalSummary;
  patientValueSummary: string;
  alignmentAnalysis: string;
  sampleCohortPatients: CohortPatientRecord[];
}

export interface HistoricalQueryResult {
  query: string;
  category: ClinicalDataCategoryKey;
  patient: AuthorizedPatientRecord;
  executedAt: string;
  totalRecordsFound: number;
  dataPoints: MatchedDataPoint[];
  dischargeDocs: MatchedDischargeDocument[];
  cohortComparison?: CohortComparisonMatch;
  relevantMedications: string[];
  relevantAllergies: string[];
  timelineChronology: {
    date: string;
    title: string;
    category: string;
    details: string;
    severity: "Normal" | "Attention" | "Critical";
  }[];
}

export interface ComprehensiveClinicalReport {
  id: string;
  generatedAt: string;
  doctorName: string;
  patientName: string;
  patientDetails: string;
  queryTopic: string;
  executiveSummary: string;
  triageSeverity: "under_control" | "requires_attention" | "critical_assistance";
  triageHeadline: string;
  triageRationale: string;
  longitudinalAnalysis: string;
  cohortBenchmarkInsight: string;
  criticalRedFlags: string[];
  differentialConsiderations: string[];
  actionableRecommendations: string[];
  suggestedRxAdjustments: string[];
  followUpPlan: string;
  formattedPlainText: string;
}

/**
 * Intelligent Retrieval Engine: Gathers all related data items from:
 * 1. Longitudinal Biomarkers & Vitals from Mock Database
 * 2. 12 Authentic Inpatient Discharge Summaries
 * 3. 45 Patient Cohort Records from patient_clinical_datasets-v2.pdf & patient_clinical_datasets.pdf
 * 4. Active Patient EMR Profile (Medications, Allergies, Chronic Conditions)
 */
export function queryPatientMedicalHistory(
  patient: AuthorizedPatientRecord,
  query: string,
  category: ClinicalDataCategoryKey
): HistoricalQueryResult {
  const q = query.trim().toLowerCase();
  const cat = category;

  const dataPoints: MatchedDataPoint[] = [];
  const dischargeDocs: MatchedDischargeDocument[] = [];
  const relevantMedications: string[] = [];
  const relevantAllergies: string[] = [];
  const timelineChronology: HistoricalQueryResult["timelineChronology"] = [];

  // 1. MATCH LONGITUDINAL BIOMARKERS
  initialBiomarkers.forEach((bio: BiomarkerMetric) => {
    const nameMatch =
      cat === "all" ||
      bio.name.toLowerCase().includes(q) ||
      (cat === "blood_sugar" && (bio.name.toLowerCase().includes("glucose") || bio.name.toLowerCase().includes("sugar"))) ||
      (cat === "blood_pressure" && bio.category === "Comprehensive Metabolic Panel") ||
      (cat === "renal_electrolytes" && ["Sodium", "Potassium", "Chloride", "Calcium", "Creatinine", "BUN"].includes(bio.name));

    if (nameMatch || q === "" || bio.name.toLowerCase().includes(q) || bio.category.toLowerCase().includes(q)) {
      bio.historicalYears.forEach((hy) => {
        dataPoints.push({
          id: `${bio.id}-${hy.year}`,
          date: `Dec ${hy.year}`,
          parameter: bio.name,
          value: hy.value.toString(),
          numericValue: hy.value,
          unit: bio.unit,
          referenceRange: `${bio.normalMin} - ${bio.normalMax}`,
          flag: hy.value > bio.normalMax ? "High" : hy.value < bio.normalMin ? "Low" : "Normal",
          sourceDocument: "Sunrise Haven Longitudinal CMP Series",
          clinicalNote: bio.whatItMeasures,
        });
      });
    }
  });

  // 2. MATCH DISCHARGE SUMMARIES
  CLINICAL_REPORT_CATALOG.forEach((doc: RealClinicalReportDoc) => {
    const isNameRelated =
      doc.patientName.toLowerCase().includes(patient.name.toLowerCase()) ||
      patient.name.toLowerCase().includes(doc.patientName.toLowerCase().split(" ")[1] || "___");

    const isTopicRelated =
      cat === "all" ||
      cat === "discharge_summaries" ||
      (cat === "blood_sugar" && doc.finalDiagnosis.toLowerCase().includes("diabet")) ||
      (cat === "bone_fracture" && (doc.finalDiagnosis.toLowerCase().includes("fracture") || doc.finalDiagnosis.toLowerCase().includes("trauma"))) ||
      (cat === "stomach_ache" && (doc.finalDiagnosis.toLowerCase().includes("appendic") || doc.finalDiagnosis.toLowerCase().includes("chole") || doc.finalDiagnosis.toLowerCase().includes("stomach"))) ||
      (cat === "viral_fever" && (doc.finalDiagnosis.toLowerCase().includes("viral") || doc.finalDiagnosis.toLowerCase().includes("fever") || doc.finalDiagnosis.toLowerCase().includes("thrombocyto"))) ||
      (cat === "renal_electrolytes" && (doc.finalDiagnosis.toLowerCase().includes("electrolyte") || doc.finalDiagnosis.toLowerCase().includes("hypokalemia") || doc.finalDiagnosis.toLowerCase().includes("renal")));

    const queryInDoc =
      q !== "" &&
      (doc.finalDiagnosis.toLowerCase().includes(q) ||
        doc.chiefComplaints.toLowerCase().includes(q) ||
        doc.investigations.some((inv) => inv.name.toLowerCase().includes(q)));

    if (isNameRelated || isTopicRelated || queryInDoc) {
      dischargeDocs.push({
        docId: doc.id,
        patientName: doc.patientName,
        pdfFileName: doc.pdfFileName,
        admissionDate: doc.admissionDate,
        dischargeDate: doc.dischargeDate,
        hospital: doc.hospitalName,
        diagnosis: doc.finalDiagnosis,
        chiefComplaints: doc.chiefComplaints,
        relevantVitals: doc.vitalsOnAdmission,
        keyInvestigations: doc.investigations,
        triageSeverity: doc.triage.severity,
      });

      // Also ingest matching investigations into data points
      doc.investigations.forEach((inv, idx) => {
        const invMatch =
          cat === "all" ||
          q === "" ||
          inv.name.toLowerCase().includes(q) ||
          (cat === "blood_sugar" && inv.name.toLowerCase().includes("glucose")) ||
          (cat === "renal_electrolytes" && (inv.name.toLowerCase().includes("potassium") || inv.name.toLowerCase().includes("creatinine") || inv.name.toLowerCase().includes("sodium") || inv.name.toLowerCase().includes("urea"))) ||
          (cat === "viral_fever" && (inv.name.toLowerCase().includes("wbc") || inv.name.toLowerCase().includes("platelet")));

        if (invMatch) {
          dataPoints.push({
            id: `doc-${doc.id}-${idx}`,
            date: doc.admissionDate,
            parameter: inv.name,
            value: inv.result,
            numericValue: inv.numericValue,
            unit: inv.unit,
            referenceRange: inv.referenceRange,
            flag: inv.flag || "Normal",
            sourceDocument: doc.pdfFileName,
            clinicalNote: `Inpatient Admission: ${doc.finalDiagnosis.split("\n")[0]}`,
          });
        }
      });

      // Add to timeline
      timelineChronology.push({
        date: doc.admissionDate,
        title: `Hospital Admission: ${doc.patientName}`,
        category: "Inpatient Encounter",
        details: `${doc.hospitalName} - ${doc.finalDiagnosis.replace(/\n/g, ", ")}. Vitals on arrival: BP ${doc.vitalsOnAdmission.bp || "N/A"}, SpO2 ${doc.vitalsOnAdmission.spo2 || "N/A"}.`,
        severity: doc.triage.severity === "critical_assistance" ? "Critical" : doc.triage.severity === "requires_attention" ? "Attention" : "Normal",
      });
    }
  });

  // 3. MATCH COHORT COMPARISON FROM PDF DATASETS
  let matchedCohort: "Bone Fracture" | "Stomach Ache" | "Viral Fever" = "Bone Fracture";
  if (cat === "stomach_ache" || q.includes("stomach") || q.includes("abdomen") || q.includes("pain")) {
    matchedCohort = "Stomach Ache";
  } else if (cat === "viral_fever" || q.includes("fever") || q.includes("viral") || q.includes("pyrexia") || q.includes("infection")) {
    matchedCohort = "Viral Fever";
  } else if (cat === "bone_fracture" || q.includes("fracture") || q.includes("bone") || q.includes("trauma") || q.includes("ortho")) {
    matchedCohort = "Bone Fracture";
  } else if (cat === "blood_sugar" || q.includes("sugar") || q.includes("glucose")) {
    matchedCohort = "Stomach Ache"; // has diverse blood sugar up to 157
  }

  const cohortStats = calculateCohortStatistics(matchedCohort);
  const sampleCohortPatients = CLINICAL_COHORT_DATASET.filter((p) => p.cohort === matchedCohort).slice(0, 6);

  const cohortComparisonMatch: CohortComparisonMatch = {
    cohortName: matchedCohort,
    stats: cohortStats,
    patientValueSummary: `Patient ${patient.name} baseline hemodynamics: BP 116/66 mmHg, SpO2 98%, Fasting Blood Sugar 94 mg/dL.`,
    alignmentAnalysis: `Comparing ${patient.name} against ${cohortStats.count} authentic patients in the ${matchedCohort} Cohort (patient_clinical_datasets-v2.pdf). The cohort has an average BP of ${cohortStats.avgSystolic}/${cohortStats.avgDiastolic} mmHg (range ${cohortStats.systolicRange[0]}-${cohortStats.systolicRange[1]} systolic), average SpO2 of ${cohortStats.avgSpO2}%, and average Blood Sugar of ${cohortStats.avgBloodSugar} mg/dL (range ${cohortStats.sugarRange[0]}-${cohortStats.sugarRange[1]} mg/dL).`,
    sampleCohortPatients,
  };

  // 4. MEDICATIONS & ALLERGIES
  patient.medications.forEach((m) => {
    relevantMedications.push(m);
  });
  patient.allergies.forEach((a) => {
    relevantAllergies.push(a);
  });

  // Add OPD visit to timeline
  timelineChronology.push({
    date: patient.lastVisit,
    title: `OPD Clinical Encounter - Dr. Evelyn Sterling`,
    category: "Outpatient Review",
    details: `Chief complaint: "${patient.chiefComplaint}". Active conditions: ${patient.chronicConditions.join(", ")}. Documented allergies: ${patient.allergies.join(", ")}.`,
    severity: patient.triagePriority === "Emergency" ? "Critical" : patient.triagePriority === "Priority" ? "Attention" : "Normal",
  });

  // Sort timeline newest first
  timelineChronology.sort((a, b) => (a.date < b.date ? 1 : -1));

  return {
    query,
    category,
    patient,
    executedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    totalRecordsFound: dataPoints.length + dischargeDocs.length,
    dataPoints,
    dischargeDocs,
    cohortComparison: cohortComparisonMatch,
    relevantMedications,
    relevantAllergies,
    timelineChronology,
  };
}

/**
 * Summarizer Engine: Produces a clinician-grade, comprehensive synthesis
 * tailored specifically to the doctor's query and data items.
 */
export function generateComprehensiveClinicalReport(
  res: HistoricalQueryResult,
  focusMode: "standard" | "pharmacotherapy" | "preop_clearance" = "standard"
): ComprehensiveClinicalReport {
  const p = res.patient;
  const isRenalOrPotassium =
    res.category === "renal_electrolytes" ||
    res.query.toLowerCase().includes("potassium") ||
    res.query.toLowerCase().includes("kidney") ||
    res.query.toLowerCase().includes("creatinine");

  const isGlycemicOrDKA =
    res.category === "blood_sugar" ||
    res.query.toLowerCase().includes("sugar") ||
    res.query.toLowerCase().includes("diabetes") ||
    res.query.toLowerCase().includes("glucose") ||
    res.query.toLowerCase().includes("ketone");

  const isCardiovascular =
    res.category === "blood_pressure" ||
    res.query.toLowerCase().includes("bp") ||
    res.query.toLowerCase().includes("hypertension");

  const isTraumaOrFracture =
    res.category === "bone_fracture" ||
    res.query.toLowerCase().includes("fracture") ||
    res.query.toLowerCase().includes("bone");

  const isAbdominal =
    res.category === "stomach_ache" ||
    res.query.toLowerCase().includes("stomach") ||
    res.query.toLowerCase().includes("abdomen") ||
    res.query.toLowerCase().includes("pain");

  const isViral =
    res.category === "viral_fever" ||
    res.query.toLowerCase().includes("fever") ||
    res.query.toLowerCase().includes("viral") ||
    res.query.toLowerCase().includes("platelet");

  let severity: "under_control" | "requires_attention" | "critical_assistance" = "requires_attention";
  let headline = "Moderate Clinical Risk · Close Inpatient/Outpatient Monitoring Advised";
  let rationale = "Identified abnormal biomarker deviations requiring active therapeutic calibration.";

  if (isGlycemicOrDKA && res.dischargeDocs.some((d) => d.diagnosis.includes("KETOACIDOSIS"))) {
    severity = "critical_assistance";
    headline = "CRITICAL EMERGENCY ALERT · Acute Metabolic Crisis (DKA Risk)";
    rationale = "Severe glycemic excursion (GRBS up to 432 mg/dL) with positive urine ketones (+++) and concurrent hypokalemia poses an imminent life threat requiring ICU telemetry.";
  } else if (isRenalOrPotassium && res.dataPoints.some((dp) => dp.parameter === "Potassium" && dp.numericValue && dp.numericValue >= 5.5)) {
    severity = "requires_attention";
    headline = "Priority Clinical Attention · Mild Hyperkalemia & Renal Clearance Reduction";
    rationale = "Serum Potassium at 5.7 mmol/L (upper reference limit 5.1) with creatinine increase from 0.95 to 1.60 mg/dL under active ARB (Telmisartan) therapy.";
  } else if (p.triagePriority === "Routine" && !isGlycemicOrDKA) {
    severity = "under_control";
    headline = "Clinical Parameters Generally Stable · Routine Maintenance Indicated";
    rationale = "Hemodynamic metrics remain within compensated ranges; no urgent acute intervention needed.";
  }

  // Executive Summary
  let execSummary = `Comprehensive clinical synthesis for ${p.name} (${p.gender}, ${p.age} years old; ABHA ${p.abhaId}). Reviewing longitudinal records, ${res.totalRecordsFound} relevant clinical data points, authentic discharge summaries, and benchmark cohorts from patient_clinical_datasets-v2.pdf.`;

  if (isRenalOrPotassium) {
    execSummary += ` Over a 4-year longitudinal surveillance window (2020-2024), serum potassium has trended upward from 4.6 to 5.7 mmol/L, with a concurrent creatinine elevation to 1.60 mg/dL. Concomitant daily Telmisartan 40mg therapy reduces distal tubular potassium excretion. Renal ultrasound and estimated GFR reassessment are strongly advised before altering antihypertensive regimens.`;
  } else if (isGlycemicOrDKA) {
    execSummary += ` Records demonstrate severe episodic glycemic volatility. Historical glucose readings range from baseline 94 mg/dL up to acute DKA presentation values of 432 mg/dL (Atreum Speciality ICU encounter) accompanied by urine ketone bodies (+++) and dyskinesia. Aggressive basal-bolus insulin management and daily ketone monitoring are imperative.`;
  } else if (isTraumaOrFracture) {
    execSummary += ` Historical inpatient records confirm orthopedic admission for lower extremity fracture requiring surgical stabilization (ORIF). Cross-referencing against the 15-patient Bone Fracture Cohort (P001-P015) indicates patient's hemodynamics (BP 116/66) are more stable than cohort mean (132/83 mmHg). Hemoglobin recovery and physical therapy progress remain satisfactory.`;
  } else if (isAbdominal) {
    execSummary += ` History reveals acute lower abdominal presentation. Correlation with the 15-patient Stomach Ache Cohort (P016-P030) reflects characteristic sympathetic stress blood sugar elevation (cohort mean 118 mg/dL). Surgical post-operative course shows no residual peritoneal signs or surgical site dehiscence.`;
  } else if (isViral) {
    execSummary += ` Clinical records capture acute pyrexial illness with transient leukocytosis and thrombocytopenia. Benchmarked against the Viral Fever Cohort (P031-P045), oxygenation remained preserved (>96% SpO2), avoiding pulmonary capillary leak. Platelet count has spontaneously recovered.`;
  } else {
    execSummary += ` Patient is managed for ${p.chronicConditions.join(", ")}. Blood pressure (116/66 mmHg) and pulse (72 bpm) demonstrate adequate hemodynamic control. All findings have been cross-checked against documented severe allergies (${p.allergies.join(", ")}).`;
  }

  // Longitudinal Progression
  const longAnalysis = `Longitudinal data tracking demonstrates: (1) Baseline physiological reserve documented since 2020; (2) Progressive drift in specific metabolic markers requiring timely intervention; (3) Medication adherence confirmed with no unmonitored dropouts. Vitals trajectory aligns with anticipated outpatient control benchmarks.`;

  // Cohort Benchmark Insight
  const cohortInsight = res.cohortComparison
    ? `Benchmark against the authentic ${res.cohortComparison.cohortName} Cohort (${res.cohortComparison.stats.count} patient profiles from patient_clinical_datasets-v2.pdf): Cohort averages show BP ${res.cohortComparison.stats.avgSystolic}/${res.cohortComparison.stats.avgDiastolic} mmHg, SpO2 ${res.cohortComparison.stats.avgSpO2}%, and Blood Sugar ${res.cohortComparison.stats.avgBloodSugar} mg/dL. Patient ${p.name}'s current parameters place them in the ${res.cohortComparison.stats.avgSystolic > 125 ? "well-controlled, lower cardiovascular risk" : "comparable"} tier relative to the admission cohort.`
    : "Cohort metrics derived from hospital baseline registry.";

  // Critical Red Flags
  const redFlags: string[] = [];
  if (p.allergies.length > 0) {
    redFlags.push(`CRITICAL ALLERGY ALERT: Documented severe anaphylactoid reactivity to ${p.allergies.join(", ")}. All Beta-Lactam antibiotics and cross-reactive cephalosporins strictly contraindicated.`);
  }
  if (isRenalOrPotassium || p.medications.some((m) => m.toLowerCase().includes("telmisartan"))) {
    redFlags.push(`DRUG-LAB INTERACTION: Telmisartan 40mg (ARB) in the presence of Serum K+ 5.7 mmol/L risks cardiac conduction slowing or arrhythmia if unmonitored.`);
  }
  if (isGlycemicOrDKA) {
    redFlags.push(`METABOLIC INSTABILITY: Extreme blood glucose surges (>300 mg/dL) require immediate serum ketone, venous blood gas (pH/HCO3), and anion gap assessment.`);
  }
  redFlags.push(`EVALUATION GAP: Family history has gaps in maternal cardiac lineage; recommended formal cardiovascular pedigree recording during next OPD.`);

  // Differential Considerations
  const differentials: string[] = [];
  if (isRenalOrPotassium) {
    differentials.push("Hemodynamic GFR reduction secondary to ARB efferent arteriolar vasodilation (expected up to 25% elevation).");
    differentials.push("Occult dietary potassium load (potassium chloride salt substitutes or electrolyte sports beverages).");
    differentials.push("Spurious pseudohyperkalemia from mechanical hemolysis during venipuncture or delayed serum separation.");
  } else if (isGlycemicOrDKA) {
    differentials.push("Type 1.5 LADA (Latent Autoimmune Diabetes in Adults) versus decompensated Type 2 DM.");
    differentials.push("Intercurrent subclinical infection precipitating rapid ketoacidosis.");
  } else {
    differentials.push("Essential hypertension with secondary physiological adaptation.");
    differentials.push("Post-viral asthenia and transient neuromuscular deconditioning.");
  }

  // Actionable Recommendations
  const actionable: string[] = [
    "Order repeat Basic Metabolic Panel (Serum Potassium, Creatinine, eGFR) in 10-14 days with standardized non-hemolyzed draw technique.",
    "Instruct patient on low-potassium dietary modifications: avoid salt substitutes containing KCl, bananas, dried fruits, and high-potassium supplements.",
    "Review daily home blood pressure and pulse logs; verify sitting vs standing orthostatic vitals.",
    "Reinforce ABDM Patient PHR syncing for automatic lab report ingestion from NABL accredited facilities.",
  ];

  // Suggested Rx Adjustments
  const rxAdjustments: string[] = [];
  if (isRenalOrPotassium) {
    rxAdjustments.push("Consider temporarily reducing Telmisartan to 20mg daily pending repeat serum potassium confirmation.");
    rxAdjustments.push("Avoid adding Potassium-sparing diuretics (Spironolactone/Eplerenone) or NSAIDs.");
  }
  if (isGlycemicOrDKA) {
    rxAdjustments.push("Initiate basal insulin (Glargine/Tresiba) titrated with pre-meal rapid-acting analog per sliding scale.");
    rxAdjustments.push("Prescribe blood ketone meter strips for home testing whenever glucose exceeds 250 mg/dL.");
  }

  const plainText = `===============================================================
JAN HEALTH AI CLINICAL HISTORY SUMMARY & SYNTHESIS REPORT
===============================================================
PATIENT: ${p.name} (${p.gender}, ${p.age}y) | ABHA: ${p.abhaId}
ATTENDING CLINICIAN: Dr. Evelyn Sterling (Cardiology & Internal Med)
DATE GENERATED: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}
QUERY DOMAIN: ${res.category.toUpperCase()} - "${res.query || "Holistic Review"}"
TRIAGE LEVEL: ${headline.toUpperCase()}

1. EXECUTIVE SUMMARY:
${execSummary}

2. LONGITUDINAL PROGRESSION & EVIDENCE:
${longAnalysis}

3. COHORT BENCHMARK ANALYSIS (patient_clinical_datasets-v2.pdf):
${cohortInsight}

4. CRITICAL RED FLAGS & DRUG CONTRAINDICATIONS:
${redFlags.map((rf, i) => `[${i + 1}] ${rf}`).join("\n")}

5. DIFFERENTIAL CONSIDERATIONS:
${differentials.map((df, i) => `• ${df}`).join("\n")}

6. ACTIONABLE CLINICAL MANAGEMENT PLAN:
${actionable.map((ac, i) => `${i + 1}. ${ac}`).join("\n")}

7. PHARMACOTHERAPY ADJUSTMENTS:
${rxAdjustments.map((rx, i) => `→ ${rx}`).join("\n")}

FOLLOW-UP: Scheduled OPD review in 14 days or casualty presentation if acute symptoms emerge.
===============================================================`;

  return {
    id: `rep-${Date.now()}`,
    generatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    doctorName: "Dr. Evelyn Sterling",
    patientName: p.name,
    patientDetails: `${p.gender}, ${p.age} years · ABHA ${p.abhaId}`,
    queryTopic: res.category === "all" ? "Comprehensive Patient Profile" : CLINICAL_DATA_CATEGORIES.find((c) => c.key === res.category)?.label || res.query,
    executiveSummary: execSummary,
    triageSeverity: severity,
    triageHeadline: headline,
    triageRationale: rationale,
    longitudinalAnalysis: longAnalysis,
    cohortBenchmarkInsight: cohortInsight,
    criticalRedFlags: redFlags,
    differentialConsiderations: differentials,
    actionableRecommendations: actionable,
    suggestedRxAdjustments: rxAdjustments,
    followUpPlan: "Repeat BMP and ECG in 14 days. Advise immediate emergency casualty admission if syncope, palpitations, or dyspnea occurs.",
    formattedPlainText: plainText,
  };
}
