import { getSupabase } from "./supabaseClient";
import { DoctorReportRequest, ReportRequestStatus } from "@/types/reportRequests";

// ─────────────────────────────────────────────────────────────────────────────
// Supabase CRUD helpers for `doctor_report_requests`
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Submit a new report upload request from a doctor.
 * On success, the patient sees it as a pending request in their portal.
 */
export async function submitDoctorReportRequest(
  request: Omit<DoctorReportRequest, "id">
): Promise<{ success: boolean; id?: string; error?: string }> {
  const supabase = getSupabase();
  if (!supabase) {
    // Graceful offline fallback: generate a local ID and return success
    const id = `drr-${Date.now()}`;
    return { success: true, id };
  }

  const id = `drr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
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
    storage_path: request.storagePath ?? null,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  // Also write an audit log entry
  await supabase.from("clinical_audit_logs").insert({
    id: `aud-${Date.now()}`,
    timestamp: request.requestedAt,
    action: "DOCTOR_REPORT_UPLOAD_REQUEST",
    patient_name: request.patientName,
    doctor_name: request.doctorName,
    details: `Doctor ${request.doctorName} requested upload of '${request.reportFileName}' for patient ABHA ${request.patientAbhaId}.`,
    scope: "Doctor → Patient Report Consent Flow",
  });

  return { success: true, id };
}

/**
 * Fetch all pending (or all) report requests for a patient's ABHA ID.
 */
export async function fetchReportRequestsForPatient(
  abhaId: string,
  status?: ReportRequestStatus
): Promise<DoctorReportRequest[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  try {
    let query = supabase
      .from("doctor_report_requests")
      .select("*")
      .eq("patient_abha_id", abhaId)
      .order("requested_at_iso", { ascending: false });

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map(mapRow);
  } catch {
    return [];
  }
}

/**
 * Fetch all requests submitted by a specific doctor (for their "Sent Requests" panel).
 */
export async function fetchRequestsByDoctor(
  doctorName: string
): Promise<DoctorReportRequest[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("doctor_report_requests")
      .select("*")
      .eq("doctor_name", doctorName)
      .order("requested_at_iso", { ascending: false });

    if (error || !data) return [];
    return data.map(mapRow);
  } catch {
    return [];
  }
}

/**
 * Approve or deny a pending report request.
 * Returns true on success.
 */
export async function respondToReportRequest(
  requestId: string,
  response: "approved" | "denied",
  patientNote?: string
): Promise<boolean> {
  const supabase = getSupabase();
  const now = new Date();
  const respondedAtIso = now.toISOString();
  const respondedAt = now.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  if (!supabase) return true; // offline mode – optimistically succeed

  const { error } = await supabase
    .from("doctor_report_requests")
    .update({
      status: response,
      responded_at: respondedAt,
      responded_at_iso: respondedAtIso,
      patient_note: patientNote ?? null,
    })
    .eq("id", requestId);

  return !error;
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
