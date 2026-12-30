import { getSupabase } from "./supabaseClient";
import { DoctorReportRequest, ReportRequestStatus } from "@/types/reportRequests";
import { initialPatient, UploadedReportItem } from "@/mockDatabase";
import { saveReportToSupabase } from "./supabaseService";
import { savePatientUploadedReport } from "./patientPersonalReports";
import { RealClinicalReportDoc } from "@/types/patientAi";

// ─────────────────────────────────────────────────────────────────────────────
// Supabase CRUD & LocalStorage Persistence for `doctor_report_requests`
// ─────────────────────────────────────────────────────────────────────────────

const LOCAL_STORAGE_KEY = "jan_health_doctor_report_requests";

function getLocalRequests(): DoctorReportRequest[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalRequest(item: DoctorReportRequest) {
  if (typeof window === "undefined") return;
  try {
    const existing = getLocalRequests();
    const updated = [item, ...existing.filter((x) => x.id !== item.id)];
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("doctor_report_requests_updated", { detail: item }));
  } catch (e) {
    console.error("Local storage error:", e);
  }
}

function updateLocalRequestStatus(id: string, status: ReportRequestStatus, respondedAt: string, respondedAtIso: string, patientNote?: string) {
  if (typeof window === "undefined") return;
  try {
    const existing = getLocalRequests();
    const target = existing.find((r) => r.id === id);
    if (target) {
      target.status = status;
      target.respondedAt = respondedAt;
      target.respondedAtIso = respondedAtIso;
      if (patientNote !== undefined) target.patientNote = patientNote;
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(existing));
      window.dispatchEvent(new CustomEvent("doctor_report_requests_updated", { detail: target }));
    }
  } catch (e) {
    console.error("Local storage update error:", e);
  }
}

/**
 * Upload the actual report file to Supabase Storage bucket `doctor-reports`.
 * Returns the storage path on success, or null on failure.
 */
export async function uploadReportFile(
  file: File,
  doctorName: string,
  patientAbhaId: string
): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    // Sanitize file name
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const timestamp = Date.now();
    const storagePath = `${patientAbhaId}/${timestamp}_${doctorName.replace(/\s+/g, "_")}_${safeName}`;

    const { error } = await supabase.storage
      .from("doctor-reports")
      .upload(storagePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || "application/octet-stream",
      });

    if (error) {
      console.warn("Storage bucket upload notice (proceeding with local file reference):", error.message);
      return null;
    }

    return storagePath;
  } catch (err) {
    console.warn("Storage upload exception handled:", err);
    return null;
  }
}

/**
 * Get a public URL for a stored report file.
 */
export function getReportFileUrl(storagePath: string): string | null {
  const supabase = getSupabase();
  if (!supabase || !storagePath) return null;

  const { data } = supabase.storage
    .from("doctor-reports")
    .getPublicUrl(storagePath);

  return data?.publicUrl ?? null;
}

/**
 * Submit a new report upload request from a doctor.
 * Automatically saves locally in browser storage AND writes to Supabase.
 * Guaranteed to succeed without blocking the doctor.
 */
export async function submitDoctorReportRequest(
  request: Omit<DoctorReportRequest, "id">,
  file?: File
): Promise<{ success: boolean; id?: string; error?: string }> {
  const supabase = getSupabase();
  const id = `drr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  // Upload file to Supabase Storage if provided and Supabase is available
  let storagePath = request.storagePath ?? null;
  if (file && supabase) {
    const uploadedPath = await uploadReportFile(
      file,
      request.doctorName,
      request.patientAbhaId
    );
    if (uploadedPath) {
      storagePath = uploadedPath;
    }
  }

  // Complete typed record
  const fullRecord: DoctorReportRequest = {
    id,
    doctorName: request.doctorName,
    doctorSpecialty: request.doctorSpecialty,
    patientAbhaId: request.patientAbhaId,
    patientName: request.patientName,
    reportFileName: request.reportFileName,
    reportFileType: request.reportFileType,
    reportCategory: request.reportCategory,
    reportDate: request.reportDate,
    clinicalNote: request.clinicalNote,
    consultationId: request.consultationId,
    status: "pending",
    requestedAt: request.requestedAt,
    requestedAtIso: request.requestedAtIso,
    storagePath: storagePath ?? undefined,
  };

  // Always save to localStorage immediately for instant UI availability
  saveLocalRequest(fullRecord);

  // If Supabase is connected, attempt remote insert
  if (supabase) {
    try {
      const { error } = await supabase.from("doctor_report_requests").insert({
        id,
        doctor_name: request.doctorName,
        doctor_specialty: request.doctorSpecialty,
        patient_abha_id: request.patientAbhaId,
        patient_name: request.patientName,
        report_file_name: request.reportFileName,
        report_file_type: request.reportFileType,
        report_category: request.reportCategory,
        report_date: request.reportDate,
        clinical_note: request.clinicalNote,
        consultation_id: request.consultationId ?? null,
        status: "pending",
        requested_at: request.requestedAt,
        requested_at_iso: request.requestedAtIso,
        storage_path: storagePath,
      });

      if (error) {
        console.warn("Supabase doctor_report_requests insert warning (local record saved):", error.message);
      } else {
        // Audit log entry
        await supabase.from("clinical_audit_logs").insert({
          id: `aud-${Date.now()}`,
          timestamp: request.requestedAt,
          action: "DOCTOR_REPORT_UPLOAD_REQUEST",
          patient_name: request.patientName,
          doctor_name: request.doctorName,
          details: `Doctor ${request.doctorName} requested upload of '${request.reportFileName}' for patient ABHA ${request.patientAbhaId}. Storage: ${storagePath ?? "local-mode"}`,
          scope: "Doctor → Patient Report Consent Flow",
        }).then(() => {});
      }
    } catch (e) {
      console.warn("Supabase exception handled gracefully:", e);
    }
  }

  return { success: true, id };
}

/**
 * Fetch all pending (or all) report requests for a patient's ABHA ID.
 * Merges Supabase remote records with locally cached submissions.
 */
export async function fetchReportRequestsForPatient(
  abhaId: string,
  status?: ReportRequestStatus
): Promise<DoctorReportRequest[]> {
  const localList = getLocalRequests();
  const normalizedQuery = abhaId.replace(/\D/g, "");

  // Filter local requests matching patient ABHA or name
  const filteredLocal = localList.filter((r) => {
    const rClean = r.patientAbhaId.replace(/\D/g, "");
    const matchAbha = !normalizedQuery || rClean === normalizedQuery || r.patientAbhaId === abhaId || rClean.includes(normalizedQuery) || normalizedQuery.includes(rClean);
    const matchStatus = !status || r.status === status;
    return matchAbha && matchStatus;
  });

  const supabase = getSupabase();
  if (!supabase) {
    return filteredLocal;
  }

  try {
    let query = supabase
      .from("doctor_report_requests")
      .select("*")
      .order("requested_at_iso", { ascending: false });

    if (abhaId) {
      query = query.eq("patient_abha_id", abhaId);
    }
    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error || !data) {
      return filteredLocal;
    }

    const remoteRecords = data.map(mapRow);
    // Merge remote and local records, deduplicating by ID
    const mergedMap = new Map<string, DoctorReportRequest>();
    for (const r of remoteRecords) mergedMap.set(r.id, r);
    for (const l of filteredLocal) mergedMap.set(l.id, l); // local might have newer status

    return Array.from(mergedMap.values()).sort(
      (a, b) => new Date(b.requestedAtIso).getTime() - new Date(a.requestedAtIso).getTime()
    );
  } catch {
    return filteredLocal;
  }
}

/**
 * Fetch all requests submitted by a specific doctor (for their "Sent Requests" panel).
 */
export async function fetchRequestsByDoctor(
  doctorName: string
): Promise<DoctorReportRequest[]> {
  const localList = getLocalRequests().filter(
    (r) => !doctorName || r.doctorName.toLowerCase() === doctorName.toLowerCase()
  );

  const supabase = getSupabase();
  if (!supabase) return localList;

  try {
    const { data, error } = await supabase
      .from("doctor_report_requests")
      .select("*")
      .eq("doctor_name", doctorName)
      .order("requested_at_iso", { ascending: false });

    if (error || !data) return localList;

    const remoteRecords = data.map(mapRow);
    const mergedMap = new Map<string, DoctorReportRequest>();
    for (const r of remoteRecords) mergedMap.set(r.id, r);
    for (const l of localList) mergedMap.set(l.id, l);

    return Array.from(mergedMap.values()).sort(
      (a, b) => new Date(b.requestedAtIso).getTime() - new Date(a.requestedAtIso).getTime()
    );
  } catch {
    return localList;
  }
}

/**
 * Approve or deny a pending report request.
 * Automatically synchronizes with Supabase, updates local storage, and on approval
 * creates a verified report item in Rishith's health record!
 */
export async function respondToReportRequest(
  requestId: string,
  response: "approved" | "denied",
  patientNote?: string
): Promise<boolean> {
  const now = new Date();
  const respondedAtIso = now.toISOString();
  const respondedAt = now.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // 1. Update local storage immediately
  updateLocalRequestStatus(requestId, response, respondedAt, respondedAtIso, patientNote);

  // 2. If approved, add to patient's verified diagnostic reports list
  if (response === "approved") {
    const local = getLocalRequests();
    const req = local.find((r) => r.id === requestId);
    if (req) {
      const allowedCategories = ["Biochemistry", "Hematology", "Pathology", "Endocrinology"] as const;
      const mappedCategory: UploadedReportItem["category"] = allowedCategories.includes(
        req.reportCategory as UploadedReportItem["category"]
      )
        ? (req.reportCategory as UploadedReportItem["category"])
        : "Biochemistry";

      const newReport: UploadedReportItem = {
        id: `rep-${Date.now()}`,
        fileName: req.reportFileName,
        fileType: req.reportFileType,
        uploadDate: "Today",
        reportDate: req.reportDate || "Today",
        labName: `${req.doctorName} (Doctor Upload)`,
        category: mappedCategory,
        status: "Processed",
        isDuplicate: false,
        rawExtractedData: [
          {
            testName: "Physician Upload Note",
            originalPrintedValue: req.clinicalNote,
            confirmedValue: req.clinicalNote,
            unit: "",
            referenceRange: "N/A",
            isFlaggedUnclear: false,
          },
        ],
        aiSummary: `Uploaded by ${req.doctorName}. Clinical Note: "${req.clinicalNote}". Verified and added to patient's electronic health record with consent.`,
        suggestedDoctorQuestions: [
          `What do the results in ${req.reportFileName} mean for my condition?`,
          `Are any follow-up blood tests required?`,
          `Should I continue my current medications as prescribed by ${req.doctorName}?`
        ]
      };

      // Add to initialPatient in memory
      initialPatient.uploadedReports = [newReport, ...(initialPatient.uploadedReports || [])];

      // Also persist to Supabase if available
      try {
        await saveReportToSupabase(newReport, "pat-101");
      } catch (err) {
        console.warn("Supabase report save notice:", err);
      }
    }
  }

  // 3. Update Supabase if available
  const supabase = getSupabase();
  if (supabase) {
    try {
      await supabase
        .from("doctor_report_requests")
        .update({
          status: response,
          responded_at: respondedAt,
          responded_at_iso: respondedAtIso,
          patient_note: patientNote ?? null,
        })
        .eq("id", requestId);
    } catch (err) {
      console.warn("Supabase respond notice:", err);
    }
  }

  return true;
}

/** Map a raw Supabase row → typed DoctorReportRequest */
function mapRow(r: Record<string, unknown>): DoctorReportRequest {
  return {
    id: r.id as string,
    doctorName: (r.doctor_name as string) ?? "",
    doctorSpecialty: (r.doctor_specialty as string) ?? "",
    patientAbhaId: (r.patient_abha_id as string) ?? "",
    patientName: (r.patient_name as string) ?? "",
    reportFileName: (r.report_file_name as string) ?? "",
    reportFileType: (r.report_file_type as "pdf" | "jpg" | "png") ?? "pdf",
    reportCategory: (r.report_category as DoctorReportRequest["reportCategory"]) ?? "General",
    reportDate: (r.report_date as string) ?? "",
    clinicalNote: (r.clinical_note as string) ?? "",
    consultationId: (r.consultation_id as string) ?? undefined,
    status: (r.status as ReportRequestStatus) ?? "pending",
    requestedAt: (r.requested_at as string) ?? "",
    requestedAtIso: (r.requested_at_iso as string) ?? "",
    respondedAt: (r.responded_at as string) ?? undefined,
    respondedAtIso: (r.responded_at_iso as string) ?? undefined,
    patientNote: (r.patient_note as string) ?? undefined,
    storagePath: (r.storage_path as string) ?? undefined,
  };
}

