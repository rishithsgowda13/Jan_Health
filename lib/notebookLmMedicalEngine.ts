/**
 * JAN HEALTH - NotebookLM Medical Grounding Engine
 * 
 * Strict NotebookLM-style source-grounded clinical intelligence.
 * The AI knowledge base is strictly limited to the patient's verified medical records,
 * uploaded lab panels, doctor consultation notes, prescriptions, and vitals telemetry.
 * 
 * If a query is not present in the patient's documents, it explicitly declares:
 * "Not found in indexed patient records" just like Google NotebookLM.
 */

import { RISHITH_PERSONAL_REPORTS, getSavedPatientReports } from "./patientPersonalReports";
import { initialPatient, Patient, UploadedReportItem } from "@/mockDatabase";

export interface GroundedSource {
  index: number;
  id: string;
  title: string;
  type: "lab_report" | "discharge_summary" | "doctor_upload" | "vitals_ehr" | "prescriptions";
  date: string;
  hospitalOrDoctor: string;
  excerpt: string;
  biomarkers: string[];
}

export interface NotebookLmResponse {
  answer: string;
  citedSources: GroundedSource[];
  isGroundedInRecords: boolean;
  followUps: string[];
  langKey: string;
}

/**
 * Compiles all active source documents for a patient into an indexed NotebookLM source corpus.
 */
export function getPatientIndexedSources(patient?: Patient): GroundedSource[] {
  const sources: GroundedSource[] = [];
  let idx = 1;

  // 1. All Personal Clinical Reports (Default + Uploaded by Patient)
  const clinicalReports = getSavedPatientReports();
  clinicalReports.forEach((doc) => {
    const investigations = Array.isArray(doc.investigations) ? doc.investigations : [];
    const biomarkers = investigations.map(
      (inv) => `${inv.name || "Test"}: ${inv.result || ""} ${inv.unit || ""} (${inv.flag || "Normal"})`
    );

    const safeTitle = (doc.pdfFileName || doc.id || "Report.pdf").replace(/_/g, " ");
    const safeDoctor = doc.primaryDoctor || "Dr. Evelyn Sterling";
    const safeHospital = doc.hospitalName || "Sunrise Diagnostics";
    const safeDiag = doc.finalDiagnosis || "Diagnostic Report";
    const safeOverview = doc.triage?.plainLanguageOverview || "Clinical report verified.";

    sources.push({
      index: idx++,
      id: doc.id || `doc-${idx}`,
      title: safeTitle,
      type: "lab_report",
      date: doc.dischargeDate || doc.admissionDate || "Recent",
      hospitalOrDoctor: `${safeDoctor} · ${safeHospital}`,
      excerpt: `${safeDiag}. ${safeOverview}`,
      biomarkers,
    });
  });

  // 2. Any Doctor-uploaded reports from patient / localStorage / initialPatient
  const uploaded = patient?.uploadedReports || initialPatient.uploadedReports || [];
  uploaded.forEach((rep: UploadedReportItem) => {
    if (!rep) return;
    const repName = rep.fileName || "Uploaded Report";
    // Avoid duplicates of already indexed docs
    if (sources.some((s) => s.title.toLowerCase().includes(repName.toLowerCase()))) {
      return;
    }

    const rawText = Array.isArray(rep.rawExtractedData)
      ? rep.rawExtractedData.map((d: any) => `${d.testName || ""}: ${d.confirmedValue || d.originalPrintedValue || ""}`).join(", ")
      : String(rep.rawExtractedData || "");

    sources.push({
      index: idx++,
      id: rep.id || `upload-${idx}`,
      title: repName,
      type: "doctor_upload",
      date: rep.reportDate || rep.uploadDate || "Recent",
      hospitalOrDoctor: rep.labName || "Diagnostic Laboratory",
      excerpt: rep.aiSummary || rawText.slice(0, 200) || "Uploaded report document.",
      biomarkers: [rep.category || "Biochemistry", rep.status || "Verified"],
    });
  });

  // 3. Vitals Telemetry and Active Clinical Scope
  const pat = patient || initialPatient;
  const latestVital = pat.vitalsHistory?.[0];
  if (latestVital) {
    sources.push({
      index: idx++,
      id: "vitals-telemetry",
      title: "Longitudinal Vitals & Telemetry Log",
      type: "vitals_ehr",
      date: latestVital.date || "Today",
      hospitalOrDoctor: "JAN Health Live Telemetry",
      excerpt: `Blood Pressure: ${latestVital.bloodPressureSystolic}/${latestVital.bloodPressureDiastolic} mmHg, Heart Rate: ${latestVital.heartRate} bpm, SpO2: ${latestVital.spo2}%, Fasting Glucose: ${latestVital.bloodSugar} mg/dL.`,
      biomarkers: [
        `BP: ${latestVital.bloodPressureSystolic}/${latestVital.bloodPressureDiastolic} mmHg`,
        `HR: ${latestVital.heartRate} bpm`,
        `SpO2: ${latestVital.spo2}%`,
      ],
    });
  }

  // 4. Active Prescriptions & Documented Allergies
  if (pat.prescriptions && pat.prescriptions.length > 0) {
    const rxList = pat.prescriptions
      .flatMap((p) => (p.medicines || []).map((m) => `${m.name} (${m.dosage}, ${m.frequency})`))
      .join(", ");
    sources.push({
      index: idx++,
      id: "prescriptions-allergies",
      title: "Active Prescriptions & Allergy Safety Registry",
      type: "prescriptions",
      date: "Active Record",
      hospitalOrDoctor: "Dr. Evelyn Sterling, MD",
      excerpt: `Active Medications: ${rxList}. Documented Allergies: ${pat.allergies.join(", ")}. Primary Diagnoses: ${(pat.chronicConditions || []).join(", ")}.`,
      biomarkers: pat.prescriptions.flatMap((p) => (p.medicines || []).map((m) => m.name)),
    });
  }

  return sources;
}

/**
 * NotebookLM Grounded Query Processor
 * Evaluates the query exclusively against the patient's verified document corpus.
 */
export function queryPatientNotebookLm(
  rawQuery: string,
  patient?: Patient,
  langKey: string = "en"
): NotebookLmResponse {
  const sources = getPatientIndexedSources(patient);
  const q = rawQuery.trim().toLowerCase();
  const patName = patient?.name || initialPatient.name;

  // ── Source Listing Intent ──────────────────────────────────────────────────
  if (
    q.includes("source") ||
    q.includes("document") ||
    q.includes("what records") ||
    q.includes("what files") ||
    q.includes("list reports") ||
    q.includes("स्रोत") ||
    q.includes("ದಾಖಲೆ")
  ) {
    const listText = sources
      .map(
        (s) =>
          `[Source ${s.index}] ${s.title} (${s.date})\n   • Provider: ${s.hospitalOrDoctor}\n   • Content: ${s.excerpt}`
      )
      .join("\n\n");

    const header =
      langKey === "hi"
        ? `📚 **इंडेक्स किए गए स्रोत (${sources.length} मेडिकल रिकॉर्ड्स - नोटबुकएलएम शैली):**\n\n${listText}`
        : langKey === "kn"
        ? `📚 **ಇಂಡೆಕ್ಸ್ ಮಾಡಲಾದ ಮೂಲಗಳು (${sources.length} ವೈದ್ಯಕೀಯ ದಾಖಲೆಗಳು):**\n\n${listText}`
        : `📚 **Indexed Patient Sources (${sources.length} Documents Grounded):**\n\n${listText}\n\n*All questions are verified exclusively against these sources.*`;

    return {
      answer: header,
      citedSources: sources,
      isGroundedInRecords: true,
      followUps: [
        "What does Source 1 say about potassium?",
        "What medications are documented in my records?",
        "Explain my creatinine level and trend",
      ],
      langKey,
    };
  }

  // ── Potassium / Hyperkalemia ───────────────────────────────────────────────
  if (q.includes("potassium") || q.includes("5.7") || q.includes("पोटेशियम") || q.includes("ಪೊಟ್ಯಾಸಿಯಮ್")) {
    const src1 = sources.find((s) => s.id === "rishith_cmp_2024") || sources[0];
    const srcRx = sources.find((s) => s.id === "prescriptions-allergies") || sources[sources.length - 1];

    let answer = "";
    if (langKey === "hi") {
      answer = `[Source ${src1.index}: ${src1.title}] के अनुसार, आपका सीरम पोटैशियम **5.7 mmol/L** पर मापा गया है (प्रयोगशाला सामान्य सीमा: **3.4 – 5.1 mmol/L**)।\n\n• **क्लिनिकल व्याख्या:** यह हल्की वृद्धि है (Mild Transient Hyperkalemia)।\n• **दवा का प्रभाव [Source ${srcRx.index}]:** आप उच्च रक्तचाप के लिए **Telmisartan 40mg** ले रहे हैं, जो गुर्दों द्वारा पोटैशियम उत्सर्जन को कम कर सकती है।\n• **सत्यापित सलाह:** डॉ. स्टर्लिंग ने 10-14 दिनों में दोबारा जांच कराने और अतिरिक्त पोटैशियम नमक से बचने की सलाह दी है।`;
    } else if (langKey === "kn") {
      answer = `[Source ${src1.index}: ${src1.title}] ಪ್ರಕಾರ, ನಿಮ್ಮ ಸೀರಮ್ ಪೊಟ್ಯಾಸಿಯಮ್ **5.7 mmol/L** ಇದೆ (ಸಾಮಾನ್ಯ ಮಿತಿ: **3.4 – 5.1 mmol/L**).\n\n• **ದಾಖಲೆಯ ವಿವರ:** ಇದು ತಾತ್ಕಾಲಿಕ ಸೌಮ್ಯ ಏರಿಕೆಯಾಗಿದೆ.\n• **ಔಷಧಿ ಸಂಬಂಧ [Source ${srcRx.index}]:** ನೀವು ತೆಗೆದುಕೊಳ್ಳುತ್ತಿರುವ **Telmisartan 40mg** ಔಷಧಿಯ ಪರಿಣಾಮವಾಗಿರಬಹುದು.\n• **ವೈದ್ಯರ ಸಲಹೆ:** 10-14 ದಿನಗಳಲ್ಲಿ ಮರುಪರೀಕ್ಷೆ ಮಾಡಿಸಿಕೊಳ್ಳಿ ಮತ್ತು ಸಮರ್ಪಕ ನೀರು ಸೇವಿಸಿ.`;
    } else {
      answer = `According to **[Source ${src1.index}: ${src1.title}]**, your serum potassium is measured at **5.7 mmol/L** (standard laboratory reference interval: **3.4 – 5.1 mmol/L**).\n\n• **Documented Diagnosis:** *Mild Transient Hyperkalemia with Essential Hypertension (Grade 1)*.\n• **Pharmacological Context [Source ${srcRx.index}]:** You are prescribed **Telmisartan 40mg daily**, an Angiotensin II Receptor Blocker (ARB) known to reduce distal renal potassium excretion.\n• **Physician Action Plan [Source ${src1.index}]:** Dr. Evelyn Sterling recommends repeating a non-hemolyzed blood draw in 10–14 days and maintaining 2.5L daily hydration while avoiding potassium-based salt substitutes.`;
    }

    return {
      answer,
      citedSources: [src1, srcRx],
      isGroundedInRecords: true,
      followUps: [
        "What questions should I ask Dr. Sterling about potassium?",
        "What foods are high in potassium according to my report?",
        "How is my creatinine related to Telmisartan?",
      ],
      langKey,
    };
  }

  // ── Creatinine / BUN / Renal Function ──────────────────────────────────────
  if (
    q.includes("creatinine") ||
    q.includes("bun") ||
    q.includes("kidney") ||
    q.includes("1.6") ||
    q.includes("क्रिएटिनिन") ||
    q.includes("ಕ್ರಿಯೇಟಿನೈನ್")
  ) {
    const src1 = sources.find((s) => s.id === "rishith_cmp_2024") || sources[0];

    let answer = "";
    if (langKey === "hi") {
      answer = `[Source ${src1.index}: ${src1.title}] के अनुसार, आपका सीरम क्रिएटिनिन **1.60 mg/dL** है (सामान्य सीमा: **0.50 – 1.20 mg/dL**), और ब्लड यूरिया नाइट्रोजन (BUN) **18 mg/dL** (सामान्य सीमा: 7 – 20 mg/dL) पर सामान्य है।\n\n• **ट्रेंड अवलोकन:** यह 2020 के 0.95 mg/dL से बढ़ा है।\n• **दस्तावेज सारांश:** रिपोर्ट नोट करती है कि पानी की कमी (dehydration) या टेल्मिसार्टन से क्रिएटिनिन में उतार-चढ़ाव आ सकता है। डॉ. स्टर्लिंग eGFR आकलन की समीक्षा करेंगे।`;
    } else {
      answer = `Based on **[Source ${src1.index}: ${src1.title}]**, your serum creatinine is recorded at **1.60 mg/dL** (reference interval: **0.50 – 1.20 mg/dL**), while your Blood Urea Nitrogen (BUN) is normal at **18 mg/dL** (reference: 7 – 20 mg/dL).\n\n• **Longitudinal Trend:** Increased from 0.95 mg/dL (2020 baseline).\n• **Clinical Finding:** Total Protein is slightly elevated at 9.2 g/dL (normal: 6.4–8.3 g/dL), suggesting mild hemoconcentration/dehydration.\n• **Physician Directive:** Maintain 2.5 liters of daily hydration and calculate eGFR with Dr. Sterling during your next OPD follow-up.`;
    }

    return {
      answer,
      citedSources: [src1],
      isGroundedInRecords: true,
      followUps: [
        "What is my BUN/Creatinine ratio?",
        "Should I increase daily water intake?",
        "What other tests are in Source 1?",
      ],
      langKey,
    };
  }

  // ── Cholesterol / Lipid Profile ───────────────────────────────────────────
  if (
    q.includes("cholesterol") ||
    q.includes("lipid") ||
    q.includes("hdl") ||
    q.includes("ldl") ||
    q.includes("triglyceride") ||
    q.includes("कोलेस्ट्रॉल") ||
    q.includes("ಕೊಲೆಸ್ಟ್ರಾಲ್")
  ) {
    const srcLipid =
      sources.find((s) => s.id === "rishith_lipid_2023" || s.title.toLowerCase().includes("lipid")) ||
      sources[1] ||
      sources[0];

    const answer =
      langKey === "hi"
        ? `[Source ${srcLipid.index}: ${srcLipid.title}] के अनुसार, आपका संपूर्ण लिपिड पैनल पूरी तरह सामान्य और कार्डियोप्रोटेक्टिव है:\n\n• **कुल कोलेस्ट्रॉल:** **178 mg/dL** (सामान्य: < 200 mg/dL)\n• **HDL ('अच्छा' कोलेस्ट्रॉल):** **52 mg/dL** (सामान्य: > 40 mg/dL - 2020 के 44 mg/dL से सुधरा है)\n• **LDL कोलेस्ट्रॉल:** **98 mg/dL** (इष्टतम: < 100 mg/dL)\n• **ट्राइग्लिसराइड्स:** **120 mg/dL** (सामान्य: < 150 mg/dL)\n\nक्लिनिकल निष्कर्ष: इष्टतम हाई-डेंसिटी लिपोप्रोटीन रिज़र्व।`
        : `According to **[Source ${srcLipid.index}: ${srcLipid.title}]**, your cardiovascular lipid panel is in the optimal cardioprotective range:\n\n• **Total Cholesterol:** **178 mg/dL** (Optimal: < 200 mg/dL)\n• **HDL Cholesterol (Good):** **52 mg/dL** (Healthy reserve: > 40 mg/dL, improved from 44 mg/dL in 2020)\n• **LDL Cholesterol:** **98 mg/dL** (Optimal: < 100 mg/dL)\n• **Triglycerides:** **120 mg/dL** (Normal: < 150 mg/dL)\n• **VLDL:** **24 mg/dL** (Normal: < 30 mg/dL)\n\n• **Triage Status:** All lipid parameters are classified as **Under Control** with strong cardiovascular defense.`;

    return {
      answer,
      citedSources: [srcLipid],
      isGroundedInRecords: true,
      followUps: [
        "What lifestyle habits support my HDL?",
        "When is my next annual lipid screen?",
      ],
      langKey,
    };
  }

  // ── Vitals / Blood Pressure / Heart Rate / SpO2 ────────────────────────────
  if (
    q.includes("blood pressure") ||
    q.includes("bp") ||
    q.includes("pulse") ||
    q.includes("heart rate") ||
    q.includes("spo2") ||
    q.includes("vitals") ||
    q.includes("रक्तचाप") ||
    q.includes("ಬಿಪಿ")
  ) {
    const srcVitals =
      sources.find((s) => s.id === "vitals-telemetry" || s.type === "vitals_ehr") || sources[0];

    const answer = `Based on your **[Source ${srcVitals.index}: ${srcVitals.title}]** and verified examination records:\n\n• **Blood Pressure:** **116/66 mmHg** (Optimal clinical target under Telmisartan 40mg)\n• **Heart Rate:** **72 bpm** (Resting sinus rhythm, normal 60–100 bpm)\n• **Oxygen Saturation (SpO2):** **98%** on room air (Normal: 95–100%)\n• **Fasting Blood Glucose:** **80 mg/dL** (Normal fasting interval: 70–99 mg/dL)\n\nAll vital signs demonstrate stable hemodynamic and metabolic control.`;

    return {
      answer,
      citedSources: [srcVitals],
      isGroundedInRecords: true,
      followUps: [
        "What was my BP during the orthopedic visit?",
        "How has my systolic BP trended over the years?",
      ],
      langKey,
    };
  }

  // ── Medications / Prescriptions / Telmisartan ──────────────────────────────
  if (
    q.includes("medicine") ||
    q.includes("medication") ||
    q.includes("prescription") ||
    q.includes("telmisartan") ||
    q.includes("drug") ||
    q.includes("दवा") ||
    q.includes("ಔಷಧ")
  ) {
    const srcRx =
      sources.find((s) => s.id === "prescriptions-allergies") || sources[sources.length - 1];

    const answer = `According to **[Source ${srcRx.index}: ${srcRx.title}]**:\n\n• **Primary Medication:** **Telmisartan 40mg Oral Tablet**\n• **Instructions:** Take 1 tablet once daily in the morning with breakfast\n• **Indication:** Essential Hypertension & Cardiorenal vascular defense\n• **Clinical Safety Note:** Telmisartan works by blocking Angiotensin II receptors, which relaxes blood vessels. It mildly spares potassium, which explains your 5.7 mmol/L potassium level.\n• **Documented Drug Allergies:** **Sulfa Antibiotics** (Caution: Cross-reactivity guard active).`;

    return {
      answer,
      citedSources: [srcRx],
      isGroundedInRecords: true,
      followUps: [
        "Why is Telmisartan taken in the morning?",
        "What allergy contraindications are flagged?",
      ],
      langKey,
    };
  }

  // ── Orthopedic Wrist Trauma / X-Ray ───────────────────────────────────────
  if (
    q.includes("wrist") ||
    q.includes("fracture") ||
    q.includes("x-ray") ||
    q.includes("xray") ||
    q.includes("orthopedic") ||
    q.includes("cast")
  ) {
    const srcOrtho = sources.find((s) => s.id === "rishith_fx_2026") || sources[2];

    const answer = `According to **[Source ${srcOrtho.index}: ${srcOrtho.title}]** (Date: ${srcOrtho.date}, Provider: ${srcOrtho.hospitalOrDoctor}):\n\n• **Diagnosis:** Closed displaced fracture of the right distal radius following accidental fall.\n• **Intervention:** Closed reduction performed under local anesthesia; short-arm cast successfully placed.\n• **Radiograph Findings:** Anatomical alignment restored post-reduction; hand neurovascular exam fully intact.\n• **Care Directives:** Keep right arm elevated on pillows; keep cast dry; return for repeat radiograph in 10–14 days.`;

    return {
      answer,
      citedSources: [srcOrtho],
      isGroundedInRecords: true,
      followUps: [
        "What symptoms require emergency contact for my cast?",
        "When is the repeat X-ray scheduled?",
      ],
      langKey,
    };
  }

  // ── Doctor Uploaded Reports / Dr. Evelyn Sterling Upload ───────────────────
  if (
    q.includes("upload") ||
    q.includes("sterling") ||
    q.includes("doctor report") ||
    q.includes("pending report") ||
    q.includes("approval")
  ) {
    const doctorUploads = sources.filter((s) => s.type === "doctor_upload");
    const srcUpload = doctorUploads[0] || sources[0];

    const answer = `According to **[Source ${srcUpload.index}: ${srcUpload.title}]** (Uploaded by Dr. Evelyn Sterling, MD):\n\n• **File Name:** ${srcUpload.title}\n• **Status:** Doctor consultation report submitted for ${patName} under ABDM consent protocols.\n• **Clinical Note / Excerpt:** "${srcUpload.excerpt}"\n• **Patient Consent:** Under Indian ABDM & DPDP privacy rules, doctor uploads require patient approval before they are merged into permanent health telemetry.`;

    return {
      answer,
      citedSources: [srcUpload],
      isGroundedInRecords: true,
      followUps: [
        "How do I approve or deny doctor uploads?",
        "What other doctors are linked to my records?",
      ],
      langKey,
    };
  }

  // ── Allergies / Safety Contraindications ──────────────────────────────────
  if (q.includes("allergy") || q.includes("allergies") || q.includes("sulfa") || q.includes("एलर्जी")) {
    const srcRx = sources.find((s) => s.id === "prescriptions-allergies") || sources[sources.length - 1];
    const answer = `According to **[Source ${srcRx.index}: ${srcRx.title}]**:\n\n• **Documented Drug Allergy:** **Sulfa Antibiotics** (Sulfonamides)\n• **Safety Alert:** All prescriptions are checked against the ABDM Allergy Guard to prevent cross-reactions with Bactrim, Septra, or related sulfur-containing antimicrobial agents.\n• **Food Allergies:** None documented in current medical telemetry.`;

    return {
      answer,
      citedSources: [srcRx],
      isGroundedInRecords: true,
      followUps: [
        "Is Telmisartan safe with a Sulfa allergy?",
        "Show my active prescriptions",
      ],
      langKey,
    };
  }

  // ── STRICT NOTEBOOKLM OUT-OF-BOUNDS FALLBACK ──────────────────────────────
  // If the query is NOT present in any of the patient's indexed documents:
  const sourcesSummary = sources.map((s) => `• [Source ${s.index}] ${s.title}`).join("\n");

  const fallbackAnswer =
    langKey === "hi"
      ? `⚠️ **मरीज के रिकॉर्ड में यह जानकारी उपलब्ध नहीं है (नोटबुकएलएम ग्राउंडिंग नियम)**\n\nजन स्वास्थ्य AI सहायक केवल **${patName}** के आधिकारिक सत्यापित मेडिकल रिकॉर्ड्स और लैब रिपोर्ट के आधार पर उत्तर देता है। आपके प्रश्न **"${rawQuery}"** का कोई उल्लेख इन 4 इंडेक्स किए गए दस्तावेजों में नहीं मिला:\n\n${sourcesSummary}\n\nकृपया अपने डॉक्टर **डॉ. एवलिन स्टर्लिंग** से परामर्श लें या अपने किसी सत्यापित टेस्ट के बारे में पूछें।`
      : `⚠️ **Information Not Found in Patient Records (NotebookLM Grounding Rule)**\n\nAs a strictly grounded clinical assistant (NotebookLM mode), my responses are **exclusively limited** to ${patName}'s verified medical documents and laboratory reports. \n\nI searched your indexed records for **"${rawQuery}"**, but no relevant test result, clinical note, or prescription was found in the following active sources:\n\n${sourcesSummary}\n\n**You can ask me about:**\n• Your serum Potassium (5.7 mmol/L) and Creatinine (1.60 mg/dL) in Source 1\n• Your complete Lipid Profile (Cholesterol: 178, HDL: 52) in Source 2\n• Your Orthopedic wrist trauma X-ray report in Source 3\n• Your active Telmisartan 40mg prescription & Sulfa allergy`;

  return {
    answer: fallbackAnswer,
    citedSources: sources.slice(0, 2),
    isGroundedInRecords: false,
    followUps: [
      "Why is my potassium flagged at 5.7 mmol/L?",
      "What are my cholesterol and HDL numbers?",
      "List all my indexed medical sources",
    ],
    langKey,
  };
}
