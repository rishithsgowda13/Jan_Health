/**
 * Types for the Doctor → Patient Report Upload Request flow
 */

export type ReportRequestStatus = "pending" | "approved" | "denied";

export interface DoctorReportRequest {
  id: string;
  /**  The doctor who submitted the request */
  doctorName: string;
  doctorSpecialty: string;
  /** Target patient ABHA ID (used to route to correct patient) */
  patientAbhaId: string;
  patientName: string;
  /** Report metadata */
  reportFileName: string;
  reportFileType: "pdf" | "jpg" | "png";
  reportCategory: "Biochemistry" | "Hematology" | "Pathology" | "Endocrinology" | "Radiology" | "Microbiology" | "General";
  reportDate: string;
  /** Clinical note the doctor attached */
  clinicalNote: string;
  consultationId?: string;
  /** Custom Doctor Report composition fields */
  isCustomDoctorReport?: boolean;
  customDiagnosis?: string;
  customParameters?: Array<{
    name: string;
    value: string;
    unit: string;
    referenceRange: string;
    flag: "Normal" | "High" | "Low" | "Critical";
  }>;
  clinicalAdvice?: string;
  /** Request lifecycle */
  status: ReportRequestStatus;
  requestedAt: string;       // human-readable, e.g. "Just now"
  requestedAtIso: string;    // ISO-8601 for ordering / Supabase
  respondedAt?: string;
  respondedAtIso?: string;
  /** Patient response */
  patientNote?: string;
  /** Supabase storage path for the actual uploaded file */
  storagePath?: string;
}

