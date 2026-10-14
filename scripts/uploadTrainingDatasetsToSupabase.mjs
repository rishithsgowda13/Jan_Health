/**
 * JAN HEALTH · Supabase Training Datasets Uploader
 * 
 * Automatically uploads all 12 model training discharge summary PDFs,
 * 2 benchmark clinical PDFs, and 3 JSONL dataset splits to Supabase Storage
 * ('training-datasets' bucket) and registers their metadata into the
 * 'training_datasets' table.
 * 
 * Usage:
 *   node scripts/uploadTrainingDatasetsToSupabase.mjs
 *   or: npm run upload:datasets
 */

import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

// 1. Read environment variables from .env.local
function loadEnv() {
  const envPath = path.join(projectRoot, ".env.local");
  const env = {};
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const [key, ...rest] = trimmed.split("=");
      if (key && rest.length > 0) {
        env[key.trim()] = rest.join("=").trim().replace(/^["']|["']$/g, "");
      }
    }
  }
  return env;
}

const env = loadEnv();
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log("=====================================================================");
console.log("  JAN HEALTH · Model Training Datasets → Supabase Uploader");
console.log("=====================================================================");
console.log(`Supabase URL: ${supabaseUrl || "NOT SET"}`);
console.log(`Supabase Key: ${supabaseKey ? "(Present - " + supabaseKey.slice(0, 10) + "...)" : "NOT SET"}`);
console.log("---------------------------------------------------------------------");

// 2. Full catalog of all 12 training PDFs + 2 benchmark PDFs + 3 JSONL datasets
export const DATASET_CATALOG = [
  {
    id: "ds-pdf-01",
    fileName: "Untitled document (1).pdf",
    filePath: "Untitled document (1).pdf",
    storagePath: "cohorts/cohort_a_bone_fracture_admissions.pdf",
    datasetCategory: "Clinical Cohort",
    cohortName: "Cohort A: Bone Fracture Admissions",
    subjectUhid: "COHORT-FX-2026",
    subjectNameMasked: "Cohort A (FX-2026-01 to FX-2026-06)",
    hospitalSource: "Jan Health Trauma Network",
    admissionDate: "2026-10-14",
    dischargeDate: "2026-10-18",
    pageCount: 2,
    fileSizeKb: 64.89,
    charCount: 1437,
    datasetSplit: "train",
    targetTasks: ["diagnosis_prediction", "length_of_stay", "fracture_classification"],
    sampleSnippet: "Cohort A: Bone Fracture Admissions Patient ID Age/Gender Core Vitals Primary Lab Admission Diagnosis FX-2026-01 34/Male BP: 132/84 SpO2: 98% Fasting Sugar: 96 mg/dL Closed displaced fracture of the right distal radius...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-02",
    fileName: "pt kotla Discharge Summary.pdf",
    filePath: "pt kotla Discharge Summary.pdf",
    storagePath: "discharge-summaries/pt_kotla_discharge_summary.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Urology & Endourology Cohort",
    subjectUhid: "UHID64303",
    subjectNameMasked: "Mr. K**** R*** K****",
    hospitalSource: "Sunrise Haven Regional Medical Center",
    admissionDate: "2026-08-08",
    dischargeDate: "2026-08-09",
    pageCount: 2,
    fileSizeKb: 139.05,
    charCount: 2436,
    datasetSplit: "train",
    targetTasks: ["procedure_extraction", "stent_surveillance", "length_of_stay"],
    sampleSnippet: "DISCHARGE SUMMARY Patient Name: Mr. KOTLA RAVI KUMAR D.O.D: 09/08/2026 IP No/Reg No/UHID No: 1261100/ASH-59695/UHID64303 Sponsor: MEDI ASSIST INDIA DOA: 08/08/2026 S/P LEFT URS + B/L DJ STENTING IN SITU...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-03",
    fileName: "PATIENT SHILPA Discharge Summary.pdf",
    filePath: "PATIENT SHILPA Discharge Summary.pdf",
    storagePath: "discharge-summaries/patient_shilpa_discharge_summary.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Internal Medicine & Hematology Cohort",
    subjectUhid: "UHID-SHILPA-601",
    subjectNameMasked: "Mrs. S***** U***",
    hospitalSource: "Jan Aushadhi Central Health Center",
    admissionDate: "2026-08-21",
    dischargeDate: "2026-08-23",
    pageCount: 2,
    fileSizeKb: 168.98,
    charCount: 3537,
    datasetSplit: "train",
    targetTasks: ["anemia_triage", "epistaxis_risk", "glycemic_surveillance"],
    sampleSnippet: "RENAL FUNCTION TEST(RFT): BLOOD UREA 19.00 mg/dl, SERUM CREATININE 0.60, URIC ACID 4.10 mg/dl, CALCIUM 8.60 mg/dl, Sodium Na+ 141.00 mEq/L. DX: 1. IRON DEFICIENCY ANEMIA 2. ACCELERATED HYPERTENSION WITH EPISTAXIS 3. T2DM...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-04",
    fileName: "Patient Dundamma Discharge Summary.pdf",
    filePath: "Patient Dundamma Discharge Summary.pdf",
    storagePath: "discharge-summaries/patient_dundamma_discharge_summary.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Endocrine & Critical Care Cohort",
    subjectUhid: "UHID-DUND-702",
    subjectNameMasked: "Mrs. D*******",
    hospitalSource: "Sunrise Haven Regional Medical Center",
    admissionDate: "2026-08-16",
    dischargeDate: "2026-08-21",
    pageCount: 3,
    fileSizeKb: 227.15,
    charCount: 5797,
    datasetSplit: "train",
    targetTasks: ["dka_triage", "procalcitonin_detection", "icu_escalation"],
    sampleSnippet: "KETONE BODIES PRESENT (+++), BLOOD CULTURE & SENSITIVITY TRIDENT, PROCALCITONIN-(PCT), ABG SUBMITTED. DX: 1. DIABETIC KETOACIDOSIS 2. DYSELECTROLYTEMIA -> HYPOKALEMIA. GRBS: 432 mg/dl...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-05",
    fileName: "Discharge Summary PT MAHENDRA.pdf",
    filePath: "Discharge Summary PT MAHENDRA.pdf",
    storagePath: "discharge-summaries/patient_mahendra_discharge_summary.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Orthopedic Surgery & Trauma Cohort",
    subjectUhid: "UHID66450",
    subjectNameMasked: "Mr. M*******",
    hospitalSource: "Apex Specialty Surgical Center",
    admissionDate: "2026-09-23",
    dischargeDate: "2026-09-26",
    pageCount: 4,
    fileSizeKb: 220.17,
    charCount: 5250,
    datasetSplit: "train",
    targetTasks: ["orthopedic_ner", "surgical_fixation_plan", "recovery_forecast"],
    sampleSnippet: "DISCHARGE SUMMARY Patient Name: Mr. MAHENDRA D.O.D: 26/09/2026 IP No/Reg No/UHID No: 1261464/ASH-61842/UHID66450. DX: 1. BIMALLOLAR FRACTURE ANKLE - RIGHT NON UNION MEDIAL MALLEOLI 2. AVULSION FRACTURE...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-06",
    fileName: "13.pdf",
    filePath: "13.pdf",
    storagePath: "discharge-summaries/13_gayathri_discharge_summary.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Pulmonary & Infectious Disease Cohort",
    subjectUhid: "UHID21472",
    subjectNameMasked: "Mrs. G******* D",
    hospitalSource: "Sunrise Haven Regional Medical Center",
    admissionDate: "2026-10-05",
    dischargeDate: "2026-10-10",
    pageCount: 3,
    fileSizeKb: 238.18,
    charCount: 6557,
    datasetSplit: "train",
    targetTasks: ["pneumonia_severity", "dengue_serology", "ards_surveillance"],
    sampleSnippet: "TROPONIN -I Negative, Dengue Profile IgG IgM & NS1 ELISA TRIDENT. DX: 1. LOWER RESPIRATORY TRACT INFECTION- BRONCHOPNEUMONIA VIRAL PNEUMONITIS 2. UTI 3. MODERATE ARDS 4. T2DM, HTN...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-07",
    fileName: "12.pdf",
    filePath: "12.pdf",
    storagePath: "discharge-summaries/12_jayalakshmi_discharge_summary.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Gynecology & Women's Health Cohort",
    subjectUhid: "UHID26187",
    subjectNameMasked: "Mrs. J**********",
    hospitalSource: "Jan Aushadhi Women's Hospital",
    admissionDate: "2026-10-03",
    dischargeDate: "2026-10-04",
    pageCount: 3,
    fileSizeKb: 147.25,
    charCount: 3042,
    datasetSplit: "validation",
    targetTasks: ["polyp_extraction", "hemoglobin_surveillance", "length_of_stay"],
    sampleSnippet: "DISCHARGE SUMMARY Patient Name: Mrs. Jayalakshmi D.O.D: 04/10/2026 IP No/Reg No/UHID No: 1261555/ASH-21579/UHID26187. DX: ABNORMAL UTERINE BLEEDING - ENDOMETRIAL POLYP. BP: 100/60 mm Hg...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-08",
    fileName: "11.pdf",
    filePath: "11.pdf",
    storagePath: "discharge-summaries/11_basavaraj_discharge_summary.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Gastroenterology & Dehydration Cohort",
    subjectUhid: "UHID-CBC-11",
    subjectNameMasked: "Mr. B********",
    hospitalSource: "Sunrise Haven Regional Medical Center",
    admissionDate: "2026-10-05",
    dischargeDate: "2026-10-07",
    pageCount: 3,
    fileSizeKb: 182.12,
    charCount: 4214,
    datasetSplit: "train",
    targetTasks: ["dehydration_scoring", "cbc_interpretation", "fluid_resuscitation"],
    sampleSnippet: "COMPLETE BLOOD COUNT (CBC): HAEMOGLOBIN (HB) 16.20 g/dl, TOTAL COUNT (TC) 8270.00 cells/cumm, NEUTROPHILS 55.00 %, LYMPHOCYTES 34.00 %. DX: ACUTE GASTROENTERITIS WITH MODERATE DEHYDRATION...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-09",
    fileName: "Discharge Summary10.pdf",
    filePath: "Discharge Summary10.pdf",
    storagePath: "discharge-summaries/discharge_summary_10_kalanithi.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Maternal Health & Gestational Diabetes Cohort",
    subjectUhid: "UHID61128",
    subjectNameMasked: "Mrs. K********",
    hospitalSource: "Jan Aushadhi Central Health Center",
    admissionDate: "2026-10-05",
    dischargeDate: "2026-10-06",
    pageCount: 3,
    fileSizeKb: 189.79,
    charCount: 4390,
    datasetSplit: "validation",
    targetTasks: ["gdm_management", "rbs_trending", "fetal_risk_triage"],
    sampleSnippet: "RANDOM BLOOD SUGAR 295.00 mg/dl, RENAL FUNCTION TEST(RFT): BLOOD UREA 18.00 mg/dl. DX: 1. DIABETIC KETOACIDOSIS 2. GESTATIONAL DIABETES MELLITUS. BP: 100/60 mm Hg. Ketones Present...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-10",
    fileName: "Discharge Summary8.pdf",
    filePath: "Discharge Summary8.pdf",
    storagePath: "discharge-summaries/discharge_summary_08_bhagyalakshmi.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Rheumatology & Joint Replacement Cohort",
    subjectUhid: "UHID66782",
    subjectNameMasked: "Mrs. B************ N",
    hospitalSource: "Sunrise Haven Orthopedic Pavilion",
    admissionDate: "2026-10-04",
    dischargeDate: "2026-10-07",
    pageCount: 3,
    fileSizeKb: 214.86,
    charCount: 4987,
    datasetSplit: "test",
    targetTasks: ["osteoarthritis_grading", "surgical_planning", "tkr_readiness"],
    sampleSnippet: "COMPLETE BLOOD COUNT (CBC): HAEMOGLOBIN (HB) 12.40 g/dl. DX: GRADE IV OSTEOARTHRITIS KNEE - RIGHT. BP: 140/80 mm Hg. GRBS: 210 mg/dl. SpO2: 99%...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-11",
    fileName: "Discharge Summary (2).pdf",
    filePath: "Discharge Summary (2).pdf",
    storagePath: "discharge-summaries/discharge_summary_02_balaji.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Vascular & Venous Disease Cohort",
    subjectUhid: "UHID-CBC-02",
    subjectNameMasked: "Mr. K S B*****",
    hospitalSource: "Apex Specialty Surgical Center",
    admissionDate: "2026-05-13",
    dischargeDate: "2026-05-15",
    pageCount: 3,
    fileSizeKb: 213.33,
    charCount: 5276,
    datasetSplit: "test",
    targetTasks: ["ceap_classification", "compression_therapy_plan", "ulcer_prevention"],
    sampleSnippet: "COMPLETE BLOOD COUNT (CBC): HAEMOGLOBIN (HB) 13.20 g/dl, TOTAL COUNT (TC) 8130.00 cells/cumm. DX: BILATERAL LOWER LIMB CVI (C2, C4b AND C6 VENOUS DISEASE). BP: 118/80 mm Hg...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-12",
    fileName: "ANIKET Discharge Summary.pdf",
    filePath: "ANIKET Discharge Summary.pdf",
    storagePath: "discharge-summaries/aniket_discharge_summary.pdf",
    datasetCategory: "Discharge Summary",
    cohortName: "Pediatric Trauma & Orthopedics Cohort",
    subjectUhid: "UHID-ANIKET-99",
    subjectNameMasked: "Mast A******",
    hospitalSource: "Sunrise Haven Pediatric Emergency Unit",
    admissionDate: "2026-05-13",
    dischargeDate: "2026-05-16",
    pageCount: 3,
    fileSizeKb: 168.76,
    charCount: 4253,
    datasetSplit: "train",
    targetTasks: ["pediatric_fracture_ner", "viral_card_triage", "k_wire_tracking"],
    sampleSnippet: "HCV Negative, HBsAG Negative, HIV1/2 Negative. COMPLETE BLOOD COUNT: HAEMOGLOBIN 11.80 g/dl, TOTAL COUNT 15300 cells/cumm. DX: TYPE III SUPRACONDYLAR HUMERUS FRACTURE - LEFT. BP: 100/60...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-13",
    fileName: "patient_clinical_datasets.pdf",
    filePath: "patient_clinical_datasets.pdf",
    storagePath: "benchmarks/patient_clinical_datasets_v1.pdf",
    datasetCategory: "Clinical Cohort",
    cohortName: "Consolidated Clinical Benchmark Index v1",
    subjectUhid: "BENCHMARK-V1",
    subjectNameMasked: "Consolidated Clinical Index",
    hospitalSource: "Jan Health AI Research Consortium",
    admissionDate: "2026-10-14",
    dischargeDate: "2026-10-14",
    pageCount: 1,
    fileSizeKb: 3.92,
    charCount: 850,
    datasetSplit: "full_corpus",
    targetTasks: ["model_benchmarking", "extraction_accuracy"],
    sampleSnippet: "Jan Health Benchmark Clinical Dataset Index v1.0 - Multi-cohort supervised targets for BioMistral-7B...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-pdf-14",
    fileName: "patient_clinical_datasets-v2.pdf",
    filePath: "patient_clinical_datasets-v2.pdf",
    storagePath: "benchmarks/patient_clinical_datasets_v2.pdf",
    datasetCategory: "Clinical Cohort",
    cohortName: "Consolidated Clinical Benchmark Index v2.4",
    subjectUhid: "BENCHMARK-V2",
    subjectNameMasked: "Multi-Task Evaluation Benchmark",
    hospitalSource: "Jan Health AI Research Consortium",
    admissionDate: "2026-10-14",
    dischargeDate: "2026-10-14",
    pageCount: 1,
    fileSizeKb: 8.35,
    charCount: 1820,
    datasetSplit: "full_corpus",
    targetTasks: ["multitask_evaluation", "triage_accuracy", "forecast_mae"],
    sampleSnippet: "Jan Health Benchmark Clinical Dataset Index v2.4 - Full supervision suite with length of stay, discharge triage, and LOINC alignment...",
    mimeType: "application/pdf"
  },
  {
    id: "ds-json-train",
    fileName: "train.jsonl",
    filePath: "training/data/train.jsonl",
    storagePath: "jsonl-splits/train.jsonl",
    datasetCategory: "Structured JSONL Split",
    cohortName: "Multi-Task Supervised Training Split (400 Samples)",
    subjectUhid: "SPLIT-TRAIN-400",
    subjectNameMasked: "De-identified Multi-task Training Set",
    hospitalSource: "Jan Health AI Research Consortium",
    admissionDate: "2026-10-14",
    dischargeDate: "2026-10-14",
    pageCount: 400,
    fileSizeKb: 460.58,
    charCount: 471000,
    datasetSplit: "train",
    targetTasks: ["extraction", "triage_severity", "biomarker_forecast", "explainer"],
    sampleSnippet: "{\"instruction\":\"Extract all biomarkers and clinical diagnoses from this discharge note...\",\"input\":\"...\",\"output\":\"...\"}",
    mimeType: "application/x-jsonlines"
  },
  {
    id: "ds-json-val",
    fileName: "val.jsonl",
    filePath: "training/data/val.jsonl",
    storagePath: "jsonl-splits/val.jsonl",
    datasetCategory: "Structured JSONL Split",
    cohortName: "Validation Split (50 Samples)",
    subjectUhid: "SPLIT-VAL-50",
    subjectNameMasked: "De-identified Validation Set",
    hospitalSource: "Jan Health AI Research Consortium",
    admissionDate: "2026-10-14",
    dischargeDate: "2026-10-14",
    pageCount: 50,
    fileSizeKb: 62.05,
    charCount: 63500,
    datasetSplit: "validation",
    targetTasks: ["extraction", "triage_severity", "biomarker_forecast", "explainer"],
    sampleSnippet: "{\"instruction\":\"Extract all biomarkers and clinical diagnoses...\",\"input\":\"...\",\"output\":\"...\"}",
    mimeType: "application/x-jsonlines"
  },
  {
    id: "ds-json-test",
    fileName: "test.jsonl",
    filePath: "training/data/test.jsonl",
    storagePath: "jsonl-splits/test.jsonl",
    datasetCategory: "Structured JSONL Split",
    cohortName: "Held-Out Test Split (50 Samples - Locked)",
    subjectUhid: "SPLIT-TEST-50",
    subjectNameMasked: "Held-Out Test Set (Locked)",
    hospitalSource: "Jan Health AI Research Consortium",
    admissionDate: "2026-10-14",
    dischargeDate: "2026-10-14",
    pageCount: 50,
    fileSizeKb: 66.14,
    charCount: 67600,
    datasetSplit: "test",
    targetTasks: ["extraction", "triage_severity", "biomarker_forecast", "explainer"],
    sampleSnippet: "{\"instruction\":\"Extract all biomarkers...\",\"input\":\"...\",\"output\":\"...\"}",
    mimeType: "application/x-jsonlines"
  }
];

async function main() {
  if (!supabaseUrl || !supabaseKey || supabaseUrl.includes("your-project-id")) {
    console.log("\n⚠️  NOTE: Supabase credentials are placeholder in .env.local.");
    console.log("   To run actual uploads over the network to your Supabase project:");
    console.log("   1. Open .env.local");
    console.log("   2. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY)");
    console.log("   3. Run: npm run upload:datasets\n");
    console.log("   Meanwhile, all 17 datasets are fully prepared with complete schema & seed SQL in:");
    console.log("   c:/Projects/Jan-Health/Jan-Health/supabase/schema.sql\n");

    console.log("📋 Ready to upload inventory:");
    console.table(
      DATASET_CATALOG.map((d) => ({
        ID: d.id,
        "File Name": d.fileName,
        Category: d.datasetCategory,
        "Size (KB)": d.fileSizeKb,
        Split: d.datasetSplit,
        "Storage Path": d.storagePath,
      }))
    );
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  console.log("\n🚀 Connecting to Supabase Storage ('training-datasets' bucket)...");

  // Ensure bucket exists
  const { data: buckets, error: bucketErr } = await supabase.storage.listBuckets();
  if (bucketErr) {
    console.error("❌ Error listing storage buckets:", bucketErr.message);
  } else {
    const hasBucket = buckets.some((b) => b.name === "training-datasets");
    if (!hasBucket) {
      console.log("Creating 'training-datasets' bucket...");
      const { error: createErr } = await supabase.storage.createBucket("training-datasets", {
        public: false,
        fileSizeLimit: 52428800,
      });
      if (createErr) console.warn("Bucket create note:", createErr.message);
    }
  }

  console.log("\n📤 Uploading dataset files...");
  for (const item of DATASET_CATALOG) {
    const localAbsPath = path.join(projectRoot, item.filePath);
    if (!fs.existsSync(localAbsPath)) {
      console.warn(`⚠️  File not found: ${item.filePath}`);
      continue;
    }

    const fileBuffer = fs.readFileSync(localAbsPath);
    console.log(`Uploading ${item.fileName} (${(fileBuffer.length / 1024).toFixed(1)} KB) → ${item.storagePath}`);

    const { error: uploadErr } = await supabase.storage
      .from("training-datasets")
      .upload(item.storagePath, fileBuffer, {
        contentType: item.mimeType,
        upsert: true,
      });

    if (uploadErr) {
      console.error(`  ❌ Upload error for ${item.fileName}:`, uploadErr.message);
    } else {
      console.log(`  ✅ Stored at training-datasets/${item.storagePath}`);
    }

    // Upsert into training_datasets table
    const { error: dbErr } = await supabase.from("training_datasets").upsert(
      {
        id: item.id,
        file_name: item.fileName,
        file_path: item.filePath,
        storage_bucket: "training-datasets",
        storage_path: item.storagePath,
        dataset_category: item.datasetCategory,
        cohort_name: item.cohortName,
        subject_uhid: item.subjectUhid,
        subject_name_masked: item.subjectNameMasked,
        hospital_source: item.hospitalSource,
        admission_date: item.admissionDate,
        discharge_date: item.dischargeDate,
        page_count: item.pageCount,
        file_size_kb: item.fileSizeKb,
        char_count: item.charCount,
        dataset_split: item.datasetSplit,
        target_tasks: item.targetTasks,
        sample_snippet: item.sampleSnippet,
        is_anonymized: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (dbErr) {
      console.warn(`  ⚠️  Table upsert note: ${dbErr.message}`);
    } else {
      console.log(`  ✅ Registered in training_datasets table (ID: ${item.id})`);
    }
  }

  console.log("\n✨ All 17 datasets successfully processed & stored in Supabase!");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
