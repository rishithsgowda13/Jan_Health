export interface ConsultationNote {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  doctorName: string;
  historyOfPresentIllness: string;
  physicalExamination: string;
  clinicalAssessment: string;
  planAndRx: string;
  patientFriendlySummary: string;
  status: "Draft" | "Clinician Approved" | "Saved to EHR";
  aiGeneratedAssisted: boolean;
  reviewedByClinician: boolean;
}

export interface ClinicalAuditLog {
  id: string;
  timestamp: string;
  action: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  details: string;
  scope: string;
}

export interface DoctorReviewAlert {
  id: string;
  patientId: string;
  patientName: string;
  reportName: string;
  timestamp: string;
  flagType: "Critical Lab Value" | "Extraction Verification" | "Drug-Allergy Inconsistency";
  source: "Metropolis Lab Analyzer" | "Sunrise Pathology OCR" | "EMR Allergy Rule";
  testName: string;
  measuredValue: string;
  referenceInterval: string;
  urgency: "Immediate" | "Priority Attention" | "Routine Check";
  isReviewed: boolean;
  actionTaken?: string;
}

export interface AuthorizedPatientRecord {
  id: string;
  name: string;
  abhaId: string;
  age: number;
  gender: string;
  bloodGroup: string;
  phone: string;
  accessGrantedUntil: string;
  accessScope: "Full EHR with Diagnostics" | "Consultation Specific" | "Emergency Break-Glass";
  consentToken: string;
  chiefComplaint: string;
  triagePriority: "Routine" | "Priority" | "Emergency";
  allergies: string[];
  medications: string[];
  chronicConditions: string[];
  lastVisit: string;
  hasNewUnreviewedReports: boolean;
}

export const initialAuthorizedPatients: AuthorizedPatientRecord[] = [
  {
    id: "pat-101",
    name: "Arjun Verma",
    abhaId: "91-4821-9923-1049",
    age: 34,
    gender: "Male",
    bloodGroup: "O+ Positive",
    phone: "+91 98765 43210",
    accessGrantedUntil: "24 Hours (Active)",
    accessScope: "Full EHR with Diagnostics",
    consentToken: "ABDM-CONSENT-2024-DR-EVELYN-STERLING",
    chiefComplaint: "Routine exam summary review & mild fatigue after workouts",
    triagePriority: "Routine",
    allergies: ["Penicillin", "Peanuts", "Sulfa drugs"],
    medications: ["Telmisartan 40mg (Morning)", "Hydration Guidance 2.5L"],
    chronicConditions: ["Hypertension (Grade 1)", "Mild Bronchospasm"],
    lastVisit: "Dec 27, 2024",
    hasNewUnreviewedReports: true,
  },
  {
    id: "pat-102",
    name: "Sunita Devi",
    abhaId: "91-3312-7811-2091",
    age: 58,
    gender: "Female",
    bloodGroup: "B+ Positive",
    phone: "+91 94821 77102",
    accessGrantedUntil: "Dec 30, 2024",
    accessScope: "Consultation Specific",
    consentToken: "ABDM-CONSENT-2024-SUNITA-DEVI",
    chiefComplaint: "Joint discomfort and HbA1c spike review (7.8%)",
    triagePriority: "Priority",
    allergies: ["Aspirin / NSAIDs"],
    medications: ["Metformin 500mg BD", "Glimepiride 1mg"],
    chronicConditions: ["Type 2 Diabetes Mellitus", "Osteoarthritis"],
    lastVisit: "Nov 14, 2024",
    hasNewUnreviewedReports: true,
  },
  {
    id: "pat-103",
    name: "Kavita Rao",
    abhaId: "91-7729-1140-6623",
    age: 26,
    gender: "Female",
    bloodGroup: "A+ Positive",
    phone: "+91 98451 22390",
    accessGrantedUntil: "Jan 10, 2025",
    accessScope: "Full EHR with Diagnostics",
    consentToken: "ABDM-CONSENT-2025-KAVITA-RAO",
    chiefComplaint: "Acute migraine with visual aura & nausea lasting 48 hours",
    triagePriority: "Routine",
    allergies: ["None known"],
    medications: ["Naproxen (SOS)", "Sumatriptan 50mg"],
    chronicConditions: ["Migraine with Aura"],
    lastVisit: "Dec 02, 2024",
    hasNewUnreviewedReports: false,
  },
  {
    id: "pat-104",
    name: "Manoj Kumar",
    abhaId: "91-8819-4402-9912",
    age: 62,
    gender: "Male",
    bloodGroup: "AB+ Positive",
    phone: "+91 97410 88201",
    accessGrantedUntil: "Emergency Window (6 Hours)",
    accessScope: "Emergency Break-Glass",
    consentToken: "EMERG-BREAK-GLASS-DR-STERLING-091",
    chiefComplaint: "Severe dyspnea, SpO2 dropping to 88%, history of COPD",
    triagePriority: "Emergency",
    allergies: ["Codeine"],
    medications: ["Formoterol + Budesonide inhaler", "Tiotropium"],
    chronicConditions: ["COPD Stage II", "Cor Pulmonale risk"],
    lastVisit: "Immediate Emergency Triage",
    hasNewUnreviewedReports: true,
  },
];

export const initialReviewAlerts: DoctorReviewAlert[] = [
  {
    id: "alt-01",
    patientId: "pat-101",
    patientName: "Arjun Verma",
    reportName: "Sunrise_Haven_CMP_Dec2024.pdf",
    timestamp: "15 mins ago",
    flagType: "Critical Lab Value",
    source: "Metropolis Lab Analyzer",
    testName: "Serum Potassium",
    measuredValue: "5.7 mmol/L",
    referenceInterval: "3.4 - 5.1 mmol/L",
    urgency: "Priority Attention",
    isReviewed: false,
  },
  {
    id: "alt-02",
    patientId: "pat-101",
    patientName: "Arjun Verma",
    reportName: "Sunrise_Haven_CMP_Dec2024.pdf",
    timestamp: "18 mins ago",
    flagType: "Extraction Verification",
    source: "Sunrise Pathology OCR",
    testName: "Creatinine eGFR Check",
    measuredValue: "1.60 mg/dL",
    referenceInterval: "0.50 - 1.20 mg/dL",
    urgency: "Priority Attention",
    isReviewed: false,
  },
  {
    id: "alt-03",
    patientId: "pat-104",
    patientName: "Manoj Kumar",
    reportName: "Emergency_ABG_Triage.pdf",
    timestamp: "Just now",
    flagType: "Critical Lab Value",
    source: "Metropolis Lab Analyzer",
    testName: "Arterial pO2 / SpO2",
    measuredValue: "88% SpO2 (pO2 56 mmHg)",
    referenceInterval: "> 95% (> 75 mmHg)",
    urgency: "Immediate",
    isReviewed: false,
  },
];

export const initialDoctorAuditLogs: ClinicalAuditLog[] = [
  {
    id: "aud-01",
    timestamp: "Today, 08:18 AM",
    action: "Record Decryption & View",
    patientId: "pat-101",
    patientName: "Arjun Verma",
    doctorName: "Dr. Evelyn Sterling",
    details: "Accessed Comprehensive Metabolic Panel & 3-year longitudinal trends under token ABDM-CONSENT-2024-DR-EVELYN-STERLING.",
    scope: "Authorized OPD Consultation",
  },
  {
    id: "aud-02",
    timestamp: "Today, 08:15 AM",
    action: "Emergency Break-Glass Override",
    patientId: "pat-104",
    patientName: "Manoj Kumar",
    doctorName: "Dr. Evelyn Sterling",
    details: "Emergency bypass logged: Acute respiratory compromise with low oxygen saturation.",
    scope: "Critical Resuscitation",
  },
];
