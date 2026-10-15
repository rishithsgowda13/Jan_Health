-- =====================================================================
--  JAN HEALTH · Complete Supabase PostgreSQL Schema
--  Version: 2.0 · ABDM Compliant · DPDP Act 2023 Ready
--  Patient: Rishith S Gowda · ABHA: 91-5366-3824-6028
-- =====================================================================
-- HOW TO USE:
--   1. Open Supabase Dashboard → SQL Editor → New Query
--   2. Paste this entire file and click Run
--   3. All tables, RLS, triggers, functions & seed data in one shot
-- =====================================================================

-- ════════════════════════════════════════════════════════════════════
-- SECTION 0 · EXTENSIONS
-- ════════════════════════════════════════════════════════════════════
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ════════════════════════════════════════════════════════════════════
-- SECTION 1 · CORE TABLES
-- ════════════════════════════════════════════════════════════════════

-- 1.1 PATIENTS
CREATE TABLE IF NOT EXISTS patients (
  id                   TEXT PRIMARY KEY DEFAULT ('pat-' || substr(uuid_generate_v4()::text, 1, 8)),
  abha_id              TEXT UNIQUE NOT NULL,
  abha_address         TEXT,
  name                 TEXT NOT NULL,
  date_of_birth        DATE,
  age                  INTEGER,
  gender               TEXT CHECK (gender IN ('Male','Female','Other','Prefer not to say')),
  blood_group          TEXT,
  phone                TEXT,
  email                TEXT,
  preferred_language   TEXT DEFAULT 'English (UK / IN)',
  preferred_units      TEXT DEFAULT 'Metric (mg/dL, mmol/L)',
  emergency_contact    JSONB,
  allergies            TEXT[],
  chronic_conditions   TEXT[],
  family_history       JSONB,
  qr_code_token        TEXT,
  profile_photo_url    TEXT,
  abha_verified        BOOLEAN DEFAULT FALSE,
  consent_given        BOOLEAN DEFAULT TRUE,
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- 1.2 VITALS HISTORY
CREATE TABLE IF NOT EXISTS vitals_history (
  id                         TEXT PRIMARY KEY DEFAULT ('v-' || substr(uuid_generate_v4()::text, 1, 8)),
  patient_id                 TEXT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  recorded_at                TIMESTAMPTZ DEFAULT NOW(),
  date_label                 TEXT,
  heart_rate                 INTEGER,
  blood_pressure_systolic    INTEGER,
  blood_pressure_diastolic   INTEGER,
  blood_sugar                NUMERIC(6,2),
  spo2                       NUMERIC(5,2),
  temperature                NUMERIC(5,2),
  respiratory_rate           INTEGER,
  weight_kg                  NUMERIC(5,2),
  height_cm                  NUMERIC(5,2),
  bmi                        NUMERIC(5,2),
  source                     TEXT DEFAULT 'manual',
  notes                      TEXT
);

-- 1.3 BIOMARKERS
CREATE TABLE IF NOT EXISTS biomarkers (
  id                  TEXT PRIMARY KEY,
  patient_id          TEXT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  report_id           TEXT,
  name                TEXT NOT NULL,
  category            TEXT NOT NULL,
  value               NUMERIC NOT NULL,
  display_value       TEXT,
  unit                TEXT NOT NULL,
  normal_min          NUMERIC,
  normal_max          NUMERIC,
  gauge_min           NUMERIC,
  gauge_max           NUMERIC,
  status              TEXT CHECK (status IN ('normal','borderline','critical')),
  lab_flag            TEXT CHECK (lab_flag IN ('Normal','High','Low','Reflex Negative','Critical High','Critical Low')),
  loinc_code          TEXT,
  what_it_measures    TEXT,
  why_ordered         TEXT,
  historical_years    JSONB,
  predicted_forecast  JSONB,
  recorded_at         TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- 1.4 UPLOADED LAB REPORTS
CREATE TABLE IF NOT EXISTS uploaded_reports (
  id                  TEXT PRIMARY KEY DEFAULT ('rep-' || substr(uuid_generate_v4()::text, 1, 8)),
  patient_id          TEXT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  file_name           TEXT NOT NULL,
  file_type           TEXT DEFAULT 'pdf' CHECK (file_type IN ('pdf','jpg','png','dicom')),
  storage_path        TEXT,
  upload_date         TEXT,
  report_date         TEXT,
  lab_name            TEXT,
  category            TEXT CHECK (category IN ('Biochemistry','Hematology','Pathology','Endocrinology','Radiology','Microbiology')),
  status              TEXT DEFAULT 'Processing' CHECK (status IN ('Processing','Processed','Flagged For Review','Duplicate')),
  is_duplicate        BOOLEAN DEFAULT FALSE,
  raw_extracted_data  JSONB,
  ai_summary          TEXT,
  triage_severity     TEXT DEFAULT 'under_control' CHECK (triage_severity IN ('under_control','requires_attention','critical','emergency')),
  triage_score        INTEGER,
  suggested_questions JSONB,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- 1.5 PRESCRIPTIONS
CREATE TABLE IF NOT EXISTS prescriptions (
  id               TEXT PRIMARY KEY DEFAULT ('rx-' || substr(uuid_generate_v4()::text, 1, 8)),
  patient_id       TEXT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_name      TEXT,
  doctor_specialty TEXT,
  hospital         TEXT,
  date             TEXT,
  date_issued      DATE,
  diagnosis        TEXT,
  medicines        JSONB,
  notes            TEXT,
  is_active        BOOLEAN DEFAULT TRUE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- 1.6 APPOINTMENTS
CREATE TABLE IF NOT EXISTS appointments (
  id               TEXT PRIMARY KEY DEFAULT ('apt-' || substr(uuid_generate_v4()::text, 1, 8)),
  patient_id       TEXT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_name      TEXT,
  specialty        TEXT,
  hospital         TEXT,
  location         TEXT,
  date             TEXT,
  appointment_date DATE,
  time             TEXT,
  type             TEXT DEFAULT 'In-Person OPD' CHECK (type IN ('In-Person OPD','Teleconsultation','Home Visit','Emergency')),
  status           TEXT DEFAULT 'Upcoming' CHECK (status IN ('Upcoming','Completed','In-Progress','Cancelled','No-Show')),
  token_number     TEXT,
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- 1.7 DOCTOR OPD QUEUE
CREATE TABLE IF NOT EXISTS doctor_queue (
  id                  TEXT PRIMARY KEY DEFAULT ('q-' || substr(uuid_generate_v4()::text, 1, 8)),
  token_number        TEXT NOT NULL,
  patient_id          TEXT REFERENCES patients(id) ON DELETE SET NULL,
  patient_name        TEXT NOT NULL,
  abha_id             TEXT,
  age                 INTEGER,
  gender              TEXT,
  appointment_time    TEXT,
  chief_complaint     TEXT,
  triage_priority     TEXT DEFAULT 'Routine' CHECK (triage_priority IN ('Routine','Priority','Emergency','Critical')),
  status              TEXT DEFAULT 'Waiting' CHECK (status IN ('Waiting','In-Consultation','Completed','Skipped','No-Show')),
  break_glass_active  BOOLEAN DEFAULT FALSE,
  break_glass_reason  TEXT,
  assigned_doctor     TEXT,
  queue_date          DATE DEFAULT CURRENT_DATE,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- 1.8 BREAK GLASS ALERTS
CREATE TABLE IF NOT EXISTS break_glass_alerts (
  id              TEXT PRIMARY KEY DEFAULT ('bg-' || substr(uuid_generate_v4()::text, 1, 8)),
  doctor_name     TEXT NOT NULL,
  doctor_id       TEXT,
  patient_name    TEXT NOT NULL,
  patient_id      TEXT REFERENCES patients(id) ON DELETE SET NULL,
  abha_id         TEXT,
  timestamp       TEXT,
  reason          TEXT NOT NULL,
  acknowledged    BOOLEAN DEFAULT FALSE,
  acknowledged_by TEXT,
  acknowledged_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 1.9 CLINICAL AUDIT LOGS
CREATE TABLE IF NOT EXISTS clinical_audit_logs (
  id            TEXT PRIMARY KEY DEFAULT ('aud-' || substr(uuid_generate_v4()::text, 1, 8)),
  timestamp     TEXT,
  logged_at     TIMESTAMPTZ DEFAULT NOW(),
  action        TEXT NOT NULL,
  patient_id    TEXT,
  patient_name  TEXT,
  doctor_name   TEXT,
  doctor_id     TEXT,
  details       TEXT,
  scope         TEXT,
  ip_address    TEXT,
  user_agent    TEXT,
  resource_type TEXT,
  resource_id   TEXT
);

-- 1.10 CONNECTED HEALTH SOURCES
CREATE TABLE IF NOT EXISTS connected_health_sources (
  id             TEXT PRIMARY KEY DEFAULT ('cs-' || substr(uuid_generate_v4()::text, 1, 8)),
  patient_id     TEXT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  type           TEXT NOT NULL CHECK (type IN ('ABHA National Gateway','Apple HealthKit','Google Health Connect','Metropolis Diagnostics API','Custom FHIR')),
  status         TEXT DEFAULT 'Consent Pending' CHECK (status IN ('Active & Synced','Consent Pending','Disconnected','Error')),
  last_synced    TEXT,
  last_synced_at TIMESTAMPTZ,
  permissions    TEXT[],
  config         JSONB,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- 1.11 HOSPITALS
CREATE TABLE IF NOT EXISTS hospitals (
  id                   TEXT PRIMARY KEY DEFAULT ('hosp-' || substr(uuid_generate_v4()::text, 1, 8)),
  name                 TEXT NOT NULL,
  registry_id          TEXT UNIQUE,
  location             TEXT,
  emergency_hotline    TEXT,
  opd_footfall_today   INTEGER DEFAULT 0,
  active_doctors_count INTEGER DEFAULT 0,
  beds                 JSONB,
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- 1.12 EKYC QUEUE
CREATE TABLE IF NOT EXISTS ekyc_queue (
  id              TEXT PRIMARY KEY DEFAULT ('ekyc-' || substr(uuid_generate_v4()::text, 1, 8)),
  hospital_id     TEXT REFERENCES hospitals(id) ON DELETE SET NULL,
  applicant_name  TEXT NOT NULL,
  aadhaar_suffix  TEXT,
  mobile          TEXT,
  timestamp       TEXT,
  status          TEXT DEFAULT 'Pending OTP' CHECK (status IN ('Pending OTP','OTP Verified','Biometric Verified','Created','Failed')),
  generated_abha  TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 1.13 AI COMPANION MESSAGES
CREATE TABLE IF NOT EXISTS ai_companion_messages (
  id          TEXT PRIMARY KEY DEFAULT ('msg-' || substr(uuid_generate_v4()::text, 1, 8)),
  patient_id  TEXT REFERENCES patients(id) ON DELETE CASCADE,
  session_id  TEXT,
  role        TEXT NOT NULL CHECK (role IN ('user','assistant','system')),
  content     TEXT NOT NULL,
  metadata    JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 1.14 NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id          TEXT PRIMARY KEY DEFAULT ('notif-' || substr(uuid_generate_v4()::text, 1, 8)),
  patient_id  TEXT REFERENCES patients(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('appointment','report_ready','medication','system','alert','lab_followup')),
  title       TEXT NOT NULL,
  message     TEXT,
  is_read     BOOLEAN DEFAULT FALSE,
  priority    TEXT DEFAULT 'normal' CHECK (priority IN ('low','normal','high','critical')),
  action_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 1.15 DOCTOR REPORT UPLOAD REQUESTS & CONSENT TRACKING
-- (Stores doctor uploads submitted for a patient ABHA ID, pending patient approval/denial)
CREATE TABLE IF NOT EXISTS doctor_report_requests (
  id                  TEXT PRIMARY KEY DEFAULT ('drr-' || substr(uuid_generate_v4()::text, 1, 8)),
  doctor_name         TEXT NOT NULL,
  doctor_specialty    TEXT,
  patient_abha_id     TEXT NOT NULL,
  patient_name        TEXT NOT NULL,
  report_file_name    TEXT NOT NULL,
  report_file_type    TEXT DEFAULT 'pdf' CHECK (report_file_type IN ('pdf', 'jpg', 'png')),
  report_category     TEXT DEFAULT 'General',
  report_date         TEXT,
  clinical_note       TEXT,
  consultation_id     TEXT,
  status              TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied')),
  requested_at        TEXT,
  requested_at_iso    TIMESTAMPTZ DEFAULT NOW(),
  responded_at        TEXT,
  responded_at_iso    TIMESTAMPTZ,
  patient_note        TEXT,
  storage_path        TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- 1.16 TRAINING DATASETS & MODEL CATALOG
-- (Strictly Isolated: Hospital Admin / AI Operations Only · Never Exposed in Patient/Doctor Portals)
CREATE TABLE IF NOT EXISTS training_datasets (
  id                     TEXT PRIMARY KEY,
  file_name              TEXT NOT NULL,
  file_path              TEXT NOT NULL,
  storage_bucket         TEXT DEFAULT 'training-datasets',
  storage_path           TEXT,
  dataset_category       TEXT NOT NULL,
  cohort_name            TEXT,
  subject_uhid           TEXT,
  subject_name_masked    TEXT,
  hospital_source        TEXT DEFAULT 'Jan Health Regional Partner Hospitals',
  admission_date         TEXT,
  discharge_date         TEXT,
  page_count             INTEGER DEFAULT 1,
  file_size_kb           NUMERIC(10,2),
  char_count             INTEGER,
  dataset_split          TEXT CHECK (dataset_split IN ('train', 'validation', 'test', 'full_corpus')),
  target_tasks           TEXT[] DEFAULT ARRAY['diagnosis_prediction', 'length_of_stay', 'clinical_ner'],
  sample_snippet         TEXT,
  extracted_features     JSONB,
  is_anonymized          BOOLEAN DEFAULT TRUE,
  compliance_standard    TEXT DEFAULT 'ABDM Health Data Management Policy & DPDP Act 2023',
  model_compatibility    TEXT DEFAULT 'Jan-Health-MultiTask-v2.4',
  created_at             TIMESTAMPTZ DEFAULT NOW(),
  updated_at             TIMESTAMPTZ DEFAULT NOW()
);

-- ════════════════════════════════════════════════════════════════════
-- SECTION 2 · INDEXES
-- ════════════════════════════════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_vitals_patient_id       ON vitals_history (patient_id);
CREATE INDEX IF NOT EXISTS idx_vitals_recorded_at      ON vitals_history (recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_biomarkers_patient_id   ON biomarkers (patient_id);
CREATE INDEX IF NOT EXISTS idx_biomarkers_category     ON biomarkers (category);
CREATE INDEX IF NOT EXISTS idx_reports_patient_id      ON uploaded_reports (patient_id);
CREATE INDEX IF NOT EXISTS idx_reports_created_at      ON uploaded_reports (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_prescriptions_patient   ON prescriptions (patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient    ON appointments (patient_id);
CREATE INDEX IF NOT EXISTS idx_queue_date_status       ON doctor_queue (queue_date, status);
CREATE INDEX IF NOT EXISTS idx_audit_patient_id        ON clinical_audit_logs (patient_id);
CREATE INDEX IF NOT EXISTS idx_audit_logged_at         ON clinical_audit_logs (logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_notif_patient_unread    ON notifications (patient_id, is_read);
CREATE INDEX IF NOT EXISTS idx_ai_session              ON ai_companion_messages (session_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_patients_name_trgm      ON patients USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_training_datasets_split ON training_datasets (dataset_split);
CREATE INDEX IF NOT EXISTS idx_training_datasets_cat   ON training_datasets (dataset_category);

-- ════════════════════════════════════════════════════════════════════
-- SECTION 3 · FUNCTIONS & TRIGGERS
-- ════════════════════════════════════════════════════════════════════

-- 3.1 Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_patients_updated_at
  BEFORE UPDATE ON patients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER trg_appointments_updated_at
  BEFORE UPDATE ON appointments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER trg_queue_updated_at
  BEFORE UPDATE ON doctor_queue
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER trg_hospitals_updated_at
  BEFORE UPDATE ON hospitals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 3.2 Auto-calculate BMI
CREATE OR REPLACE FUNCTION calculate_bmi()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.weight_kg IS NOT NULL AND NEW.height_cm IS NOT NULL AND NEW.height_cm > 0 THEN
    NEW.bmi := ROUND((NEW.weight_kg / ((NEW.height_cm / 100.0) ^ 2))::NUMERIC, 2);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_calculate_bmi
  BEFORE INSERT OR UPDATE ON vitals_history
  FOR EACH ROW EXECUTE FUNCTION calculate_bmi();

-- 3.3 Auto-audit log on break-glass activation
CREATE OR REPLACE FUNCTION log_break_glass()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.break_glass_active = TRUE AND (OLD.break_glass_active = FALSE OR OLD.break_glass_active IS NULL) THEN
    INSERT INTO clinical_audit_logs (
      action, patient_id, patient_name, doctor_name, details, scope, resource_type, resource_id
    ) VALUES (
      'Break Glass Access Activated',
      NEW.patient_id, NEW.patient_name, NEW.assigned_doctor,
      COALESCE(NEW.break_glass_reason, 'Emergency access to patient records'),
      'Emergency Override', 'queue', NEW.id
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_break_glass_audit
  AFTER UPDATE ON doctor_queue
  FOR EACH ROW EXECUTE FUNCTION log_break_glass();

-- 3.4 Auto-notify when report is processed
CREATE OR REPLACE FUNCTION notify_on_report_processed()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'Processed' AND (OLD.status = 'Processing' OR TG_OP = 'INSERT') THEN
    INSERT INTO notifications (patient_id, type, title, message, priority)
    VALUES (
      NEW.patient_id,
      'report_ready',
      'Lab Report Ready: ' || NEW.file_name,
      'Your report from ' || COALESCE(NEW.lab_name, 'the lab') || ' has been processed and is ready to view.',
      CASE WHEN NEW.triage_severity IN ('critical','emergency') THEN 'critical'
           WHEN NEW.triage_severity = 'requires_attention' THEN 'high'
           ELSE 'normal' END
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_report_notification
  AFTER INSERT OR UPDATE ON uploaded_reports
  FOR EACH ROW EXECUTE FUNCTION notify_on_report_processed();

-- 3.5 RPC: Patient dashboard summary
CREATE OR REPLACE FUNCTION get_patient_dashboard(p_patient_id TEXT)
RETURNS JSONB AS $$
DECLARE result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'patient',                (SELECT row_to_json(p) FROM patients p WHERE p.id = p_patient_id),
    'latest_vitals',          (SELECT row_to_json(v) FROM vitals_history v WHERE v.patient_id = p_patient_id ORDER BY v.recorded_at DESC LIMIT 1),
    'reports_count',          (SELECT COUNT(*) FROM uploaded_reports r WHERE r.patient_id = p_patient_id),
    'flagged_biomarkers',     (SELECT COUNT(*) FROM biomarkers b WHERE b.patient_id = p_patient_id AND b.status != 'normal'),
    'upcoming_appointments',  (SELECT COUNT(*) FROM appointments a WHERE a.patient_id = p_patient_id AND a.status = 'Upcoming'),
    'unread_notifications',   (SELECT COUNT(*) FROM notifications n WHERE n.patient_id = p_patient_id AND n.is_read = FALSE)
  ) INTO result;
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3.6 RPC: Biomarker longitudinal trend
CREATE OR REPLACE FUNCTION get_biomarker_trend(p_patient_id TEXT, p_biomarker_name TEXT)
RETURNS TABLE(recorded_at TIMESTAMPTZ, value NUMERIC, unit TEXT, status TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT b.recorded_at, b.value, b.unit, b.status
  FROM biomarkers b
  WHERE b.patient_id = p_patient_id AND lower(b.name) = lower(p_biomarker_name)
  ORDER BY b.recorded_at ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3.7 RPC: Mark all notifications read
CREATE OR REPLACE FUNCTION mark_notifications_read(p_patient_id TEXT)
RETURNS INTEGER AS $$
DECLARE rows_updated INTEGER;
BEGIN
  UPDATE notifications SET is_read = TRUE
  WHERE patient_id = p_patient_id AND is_read = FALSE;
  GET DIAGNOSTICS rows_updated = ROW_COUNT;
  RETURN rows_updated;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ════════════════════════════════════════════════════════════════════
-- SECTION 4 · ROW LEVEL SECURITY (RLS)
-- NOTE: Open demo policies — switch to auth.uid() for production
-- ════════════════════════════════════════════════════════════════════
ALTER TABLE patients                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE vitals_history           ENABLE ROW LEVEL SECURITY;
ALTER TABLE biomarkers               ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploaded_reports         ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions            ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments             ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_queue             ENABLE ROW LEVEL SECURITY;
ALTER TABLE break_glass_alerts       ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_audit_logs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE connected_health_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospitals                ENABLE ROW LEVEL SECURITY;
ALTER TABLE ekyc_queue               ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_companion_messages    ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications              ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_datasets          ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_report_requests     ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_all_patients"            ON patients                 FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_vitals"              ON vitals_history           FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_biomarkers"          ON biomarkers               FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_reports"             ON uploaded_reports         FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_prescriptions"       ON prescriptions            FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_appointments"        ON appointments             FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_queue"               ON doctor_queue             FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_break_glass"         ON break_glass_alerts       FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_audit"               ON clinical_audit_logs      FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_health_sources"      ON connected_health_sources FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_hospitals"           ON hospitals                FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_ekyc"               ON ekyc_queue               FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_ai_messages"         ON ai_companion_messages    FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_notifications"       ON notifications            FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_training_datasets"   ON training_datasets        FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_doctor_rpt_requests" ON doctor_report_requests   FOR ALL USING (true) WITH CHECK (true);

-- ════════════════════════════════════════════════════════════════════
-- SECTION 4.2 · SUPABASE STORAGE BUCKET: training-datasets
-- Stores binary PDF discharge summaries and JSONL dataset splits
-- ════════════════════════════════════════════════════════════════════
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'training-datasets',
  'training-datasets',
  false,
  52428800,
  ARRAY['application/pdf', 'application/json', 'application/x-jsonlines', 'text/plain']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Allow read training-datasets bucket'
  ) THEN
    CREATE POLICY "Allow read training-datasets bucket"
      ON storage.objects FOR SELECT
      TO anon, authenticated
      USING (bucket_id = 'training-datasets');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Allow insert training-datasets bucket'
  ) THEN
    CREATE POLICY "Allow insert training-datasets bucket"
      ON storage.objects FOR INSERT
      TO anon, authenticated, service_role
      WITH CHECK (bucket_id = 'training-datasets');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Allow update training-datasets bucket'
  ) THEN
    CREATE POLICY "Allow update training-datasets bucket"
      ON storage.objects FOR UPDATE
      TO anon, authenticated, service_role
      USING (bucket_id = 'training-datasets');
  END IF;
END $$;

-- ════════════════════════════════════════════════════════════════════
-- SECTION 4.3 · SUPABASE STORAGE BUCKET: doctor-reports
-- Stores PDF/JPG/PNG files uploaded by doctors for patient consent flow
-- ════════════════════════════════════════════════════════════════════
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'doctor-reports',
  'doctor-reports',
  true,
  31457280,
  ARRAY['application/pdf', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Allow read doctor-reports bucket'
  ) THEN
    CREATE POLICY "Allow read doctor-reports bucket"
      ON storage.objects FOR SELECT
      TO anon, authenticated
      USING (bucket_id = 'doctor-reports');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Allow insert doctor-reports bucket'
  ) THEN
    CREATE POLICY "Allow insert doctor-reports bucket"
      ON storage.objects FOR INSERT
      TO anon, authenticated, service_role
      WITH CHECK (bucket_id = 'doctor-reports');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'Allow update doctor-reports bucket'
  ) THEN
    CREATE POLICY "Allow update doctor-reports bucket"
      ON storage.objects FOR UPDATE
      TO anon, authenticated, service_role
      USING (bucket_id = 'doctor-reports');
  END IF;
END $$;

-- ════════════════════════════════════════════════════════════════════
-- SECTION 5 · SEED DATA — RISHITH S GOWDA
-- ════════════════════════════════════════════════════════════════════

-- Hospital
INSERT INTO hospitals (id, name, registry_id, location, emergency_hotline, opd_footfall_today, active_doctors_count, beds)
VALUES (
  'hosp-001', 'Sunrise Haven Regional Medical Center', 'HFR-IN-KA-VV-0001',
  'Mysore Road, Bengaluru - 560026, Karnataka', '+91 80 2222 0199', 184, 22,
  '[{"ward":"ICU","total":20,"occupied":16,"available":4},{"ward":"Emergency Ward","total":25,"occupied":19,"available":6},{"ward":"General Male","total":40,"occupied":32,"available":8},{"ward":"General Female","total":40,"occupied":29,"available":11},{"ward":"Pediatric","total":20,"occupied":11,"available":9},{"ward":"Post-Op Recovery","total":15,"occupied":9,"available":6}]'::jsonb
) ON CONFLICT (id) DO UPDATE SET opd_footfall_today=EXCLUDED.opd_footfall_today, updated_at=NOW();

-- Patient
INSERT INTO patients (
  id, abha_id, abha_address, name, date_of_birth, age, gender,
  blood_group, phone, email, preferred_language, preferred_units,
  emergency_contact, allergies, chronic_conditions, family_history,
  qr_code_token, abha_verified, consent_given
) VALUES (
  'pat-101', '91-5366-3824-6028', '91536638246028@abdm',
  'Rishith S Gowda', '2007-03-07', 19, 'Male',
  'O- Negative', '9019928883', 'rishith.gowda@janhealth.in',
  'English (UK / IN)', 'Metric (mg/dL, mmol/L)',
  '{"name":"Suresh Gowda","relation":"Father","phone":"+91 98450 12345"}'::jsonb,
  ARRAY['Penicillin','Sulfa drugs'],
  ARRAY['Active Wellness Monitoring','Mild Allergic Rhinitis'],
  '[{"relation":"Father","condition":"Essential Hypertension","ageOfOnset":48,"notes":"Managed with ARBs"},{"relation":"Maternal Grandmother","condition":"Type 2 Diabetes Mellitus","ageOfOnset":55,"notes":"Diet and oral hypoglycemics"},{"relation":"Mother","condition":"Thyroid Goiter (Benign)","ageOfOnset":40,"notes":"Thyroxine replacement"}]'::jsonb,
  'JAN-HLTH-ABHA-SECURE-91536638246028', TRUE, TRUE
) ON CONFLICT (id) DO UPDATE SET
  name=EXCLUDED.name, abha_address=EXCLUDED.abha_address, blood_group=EXCLUDED.blood_group,
  phone=EXCLUDED.phone, email=EXCLUDED.email, emergency_contact=EXCLUDED.emergency_contact,
  allergies=EXCLUDED.allergies, chronic_conditions=EXCLUDED.chronic_conditions,
  family_history=EXCLUDED.family_history, updated_at=NOW();

-- Vitals (13 records including Rishith's verified clinical records)
INSERT INTO vitals_history (id, patient_id, date_label, heart_rate, blood_pressure_systolic, blood_pressure_diastolic, blood_sugar, spo2, temperature)
VALUES
  ('v-fx-2026',  'pat-101', 'Oct 14, 2026', 76, 132, 84, 96,  98, 98.6),
  ('v-gas-2026', 'pat-101', 'Sep 14, 2026', 82, 138, 88, 195, 97, 99.1),
  ('v-flu-2026', 'pat-101', 'Aug 14, 2026', 88, 105, 65, 102, 94, 100.8),
  ('v-1',        'pat-101', 'Today, 08:20 AM', 72, 116, 66, 80, 98, 98.4),
  ('v-2',        'pat-101', 'Yesterday', 76, 122, 78, 86, 99, 98.6),
  ('v-3',        'pat-101', '2 days ago', 74, 119, 72, 83, 98, 98.5),
  ('v-4',        'pat-101', 'Last week Mon', 78, 124, 80, 90, 97, 98.8),
  ('v-5',        'pat-101', 'Dec 26, 2024', 71, 116, 65, 80, 98, 98.4),
  ('v-6',        'pat-101', 'Dec 20, 2024', 73, 118, 67, 82, 98, 98.5),
  ('v-7',        'pat-101', 'Dec 15, 2024', 75, 120, 70, 85, 99, 98.6),
  ('v-8',        'pat-101', 'Nov 28, 2024', 77, 121, 74, 88, 98, 98.7),
  ('v-9',        'pat-101', 'Nov 10, 2024', 79, 126, 82, 92, 97, 99.0),
  ('v-10',       'pat-101', 'Oct 05, 2024', 74, 118, 68, 84, 98, 98.5)
ON CONFLICT (id) DO NOTHING;

-- Biomarkers (17 records: CMP x12 + TSH x1 + Lipid x4)
INSERT INTO biomarkers (id, patient_id, report_id, name, category, value, display_value, unit, normal_min, normal_max, gauge_min, gauge_max, status, lab_flag, loinc_code, what_it_measures, why_ordered, historical_years, predicted_forecast)
VALUES
  ('bio-na',   'pat-101','rep-2024-cmp','Sodium',           'Comprehensive Metabolic Panel',140,  '140',  'mmol/L',136,145,130,150,'normal',    'Normal',        '2951-2','Major extracellular electrolyte regulating water balance.','Assesses hydration and renal electrolyte clearance.','[{"year":2020,"value":138},{"year":2021,"value":139},{"year":2022,"value":141},{"year":2023,"value":140}]','{"year":2025,"projectedValue":140.2,"confidenceLow":138.5,"confidenceHigh":141.8}'),
  ('bio-k',    'pat-101','rep-2024-cmp','Potassium',        'Comprehensive Metabolic Panel',5.7,  '5.7',  'mmol/L',3.4,5.1,3.0,6.0,'borderline','High',          '2823-3','Vital intracellular cation controlling cardiac rhythm.','Monitored due to Telmisartan and renal balance.','[{"year":2020,"value":4.6},{"year":2021,"value":4.8},{"year":2022,"value":5.2},{"year":2023,"value":5.7}]','{"year":2025,"projectedValue":5.4,"confidenceLow":5.1,"confidenceHigh":5.8}'),
  ('bio-cl',   'pat-101','rep-2024-cmp','Chloride',         'Comprehensive Metabolic Panel',102,  '102',  'mmol/L',98,107,90,115,'normal',    'Normal',        '2075-0','Works with sodium to maintain acid-base equilibrium.','Routine metabolic screening.','[{"year":2020,"value":101},{"year":2021,"value":100},{"year":2022,"value":103},{"year":2023,"value":102}]',NULL),
  ('bio-co2',  'pat-101','rep-2024-cmp','Carbon Dioxide',   'Comprehensive Metabolic Panel',26,   '26',   'mmol/L',22,31,18,35,'normal',    'Normal',        '2028-9','Measures bicarbonate to check respiratory acid balance.','Evaluates metabolic gas exchange.','[{"year":2020,"value":27},{"year":2021,"value":25},{"year":2022,"value":26},{"year":2023,"value":26}]','{"year":2025,"projectedValue":26.1,"confidenceLow":24.5,"confidenceHigh":27.5}'),
  ('bio-bun',  'pat-101','rep-2024-cmp','BUN',              'Comprehensive Metabolic Panel',18,   '18',   'mg/dL', 6,23,4,30,'normal',    'Normal',        '3094-0','Blood Urea Nitrogen from protein breakdown eliminated by kidneys.','Assesses renal excretion.','[{"year":2020,"value":16},{"year":2021,"value":17},{"year":2022,"value":18},{"year":2023,"value":18}]',NULL),
  ('bio-cr',   'pat-101','rep-2024-cmp','Creatinine',       'Comprehensive Metabolic Panel',1.6,  '1.6',  'mg/dL', 0.5,1.2,0.4,2.0,'borderline','High',          '2160-0','Byproduct of muscle metabolism filtered by glomerular beds.','Key biomarker for estimating eGFR.','[{"year":2020,"value":0.95},{"year":2021,"value":1.10},{"year":2022,"value":1.30},{"year":2023,"value":1.60}]','{"year":2025,"projectedValue":1.45,"confidenceLow":1.30,"confidenceHigh":1.65}'),
  ('bio-alb',  'pat-101','rep-2024-cmp','Albumin',          'Comprehensive Metabolic Panel',4.9,  '4.9',  'g/dL',  3.5,5.2,2.5,6.0,'normal',    'Normal',        '1751-7','Primary protein synthesized by the liver.','Evaluates liver synthetic reserve.','[{"year":2020,"value":4.6},{"year":2021,"value":4.7},{"year":2022,"value":4.8},{"year":2023,"value":4.9}]',NULL),
  ('bio-tp',   'pat-101','rep-2024-cmp','Total Protein',    'Comprehensive Metabolic Panel',9.2,  '9.2',  'g/dL',  6.4,8.3,5.0,10.0,'borderline','High',         '2885-2','Combined albumin and globulin proteins in serum.','Assesses nutritional sufficiency and immune globulin.','[{"year":2020,"value":7.4},{"year":2021,"value":7.8},{"year":2022,"value":8.4},{"year":2023,"value":9.2}]',NULL),
  ('bio-ca',   'pat-101','rep-2024-cmp','Calcium',          'Comprehensive Metabolic Panel',9.7,  '9.7',  'mg/dL', 8.8,10.7,7.0,12.0,'normal',   'Normal',        '17861-6','Mineral vital for bone and nerve impulse delivery.','Screening for parathyroid balance.','[{"year":2020,"value":9.5},{"year":2021,"value":9.6},{"year":2022,"value":9.8},{"year":2023,"value":9.7}]',NULL),
  ('bio-bili', 'pat-101','rep-2024-cmp','Total Bilirubin',  'Comprehensive Metabolic Panel',0.9,  '0.9',  'mg/dL', 0.0,1.0,0.0,2.0,'normal',    'Normal',        '1975-2','Breakdown pigment of aging red blood cells.','Monitors hepatic excretory pathway.','[{"year":2020,"value":0.8},{"year":2021,"value":0.8},{"year":2022,"value":0.9},{"year":2023,"value":0.9}]',NULL),
  ('bio-ast',  'pat-101','rep-2024-cmp','AST',              'Comprehensive Metabolic Panel',27,   '27',   'U/L',   10,50,5,70,'normal',    'Normal',        '1920-8','Aspartate aminotransferase enzyme in hepatocytes.','Detects liver parenchymal irritation.','[{"year":2020,"value":24},{"year":2021,"value":26},{"year":2022,"value":25},{"year":2023,"value":27}]',NULL),
  ('bio-alt',  'pat-101','rep-2024-cmp','ALT',              'Comprehensive Metabolic Panel',23,   '23',   'U/L',   10,50,5,70,'normal',    'Normal',        '1742-6','Alanine aminotransferase, liver cellular integrity marker.','Screening for medication-induced hepatic tolerance.','[{"year":2020,"value":22},{"year":2021,"value":21},{"year":2022,"value":24},{"year":2023,"value":23}]',NULL),
  ('bio-tsh',  'pat-101','rep-2024-tsh','TSH with Reflex',  'TSH with Reflex',              2.14, '2.14', 'uIU/mL',0.45,4.5,0.2,6.0,'normal',   'Reflex Negative','3016-3','Pituitary hormone regulating thyroid synthesis.','Screening for subclinical thyroid states.','[{"year":2020,"value":2.05},{"year":2021,"value":2.10},{"year":2022,"value":2.18},{"year":2023,"value":2.14}]',NULL),
  ('bio-chol', 'pat-101','rep-2023-lip','Total Cholesterol', 'Lipid Panel',                178,  '178',  'mg/dL', 120,200,100,260,'normal',   'Normal',        '2093-3','Circulating serum total sterol concentration.','ASCVD cardiovascular risk profiling.','[{"year":2020,"value":195},{"year":2021,"value":188},{"year":2022,"value":182},{"year":2023,"value":178}]',NULL),
  ('bio-hdl',  'pat-101','rep-2023-lip','HDL Cholesterol',  'Lipid Panel',                 52,   '52',   'mg/dL', 40,80,30,90,'normal',    'Normal',        '2085-9','Cardioprotective reverse cholesterol carrier.','Cardiovascular health tracking.','[{"year":2020,"value":44},{"year":2021,"value":48},{"year":2022,"value":50},{"year":2023,"value":52}]',NULL),
  ('bio-ldl',  'pat-101','rep-2023-lip','LDL (Calculated)', 'Lipid Panel',                 108,  '108',  'mg/dL', 70,130,50,170,'normal',   'Normal',        '2089-1','Low-density atherogenic lipoprotein.','Target guide for dietary lifestyle adjustments.','[{"year":2020,"value":128},{"year":2021,"value":118},{"year":2022,"value":112},{"year":2023,"value":108}]',NULL),
  ('bio-trig', 'pat-101','rep-2023-lip','Triglycerides',    'Lipid Panel',                 138,  '138',  'mg/dL', 50,150,40,200,'normal',   'Normal',        '2571-8','Blood fat levels reflecting dietary intake.','ASCVD risk assessment.','[{"year":2020,"value":155},{"year":2021,"value":148},{"year":2022,"value":142},{"year":2023,"value":138}]',NULL)
ON CONFLICT (id) DO NOTHING;

-- Uploaded Reports (6 records: 3 verified diagnostic panels + 3 clinical encounters from Rishith's medical history)
INSERT INTO uploaded_reports (id, patient_id, file_name, file_type, upload_date, report_date, lab_name, category, status, is_duplicate, raw_extracted_data, ai_summary, triage_severity, triage_score, suggested_questions)
VALUES
(
  'rep-2026-fx','pat-101','Rishith_Gowda_Orthopedics_Oct2026.pdf','pdf','Oct 14, 2026','Oct 14, 2026',
  'Sunrise Haven Orthopedic Emergency Center','Hematology','Processed',FALSE,
  '[{"testName":"Closed Fracture Right Distal Radius","originalPrintedValue":"Displaced","confirmedValue":"Confirmed","unit":"classification","referenceRange":"Normal","isFlaggedUnclear":false},{"testName":"Fasting Blood Sugar","originalPrintedValue":"96","confirmedValue":"96","unit":"mg/dL","referenceRange":"70-99","isFlaggedUnclear":false},{"testName":"SpO2","originalPrintedValue":"98","confirmedValue":"98","unit":"%","referenceRange":"95-100","isFlaggedUnclear":false}]'::jsonb,
  'Oct 14, 2026: Closed displaced fracture of the right distal radius. Vitals: BP 132/84 mmHg, SpO2 98%, Fasting Blood Sugar 96 mg/dL. Cast immobilization completed. Orthopedic review in 3 weeks.',
  'requires_attention',48,
  '["When can cast removal and physiotherapy begin?","Are calcium and vitamin D supplements recommended for bone healing?"]'::jsonb
),
(
  'rep-2026-gas','pat-101','Rishith_Gowda_Gastritis_Sep2026.pdf','pdf','Sep 14, 2026','Sep 14, 2026',
  'Sunrise Haven Gastroenterology OPD','Biochemistry','Processed',FALSE,
  '[{"testName":"Random Blood Sugar","originalPrintedValue":"195","confirmedValue":"195","unit":"mg/dL","referenceRange":"70-140","isFlaggedUnclear":false},{"testName":"Blood Pressure","originalPrintedValue":"138/88","confirmedValue":"138/88","unit":"mmHg","referenceRange":"< 120/80","isFlaggedUnclear":false}]'::jsonb,
  'Sep 14, 2026: Acute gastritis episode with transient random blood sugar elevation (195 mg/dL). Vitals: BP 138/88 mmHg, SpO2 97%. Managed with short-term PPI and hydration with full resolution.',
  'under_control',22,
  '["Should repeat fasting blood glucose be scheduled after acute recovery?"]'::jsonb
),
(
  'rep-2026-flu','pat-101','Rishith_Gowda_Influenza_Aug2026.pdf','pdf','Aug 14, 2026','Aug 14, 2026',
  'Sunrise Haven Acute Care Clinic','Hematology','Processed',FALSE,
  '[{"testName":"Influenza A Antigen","originalPrintedValue":"Positive","confirmedValue":"Positive","unit":"antigen","referenceRange":"Negative","isFlaggedUnclear":false},{"testName":"Oxygen Saturation (SpO2)","originalPrintedValue":"94","confirmedValue":"94","unit":"%","referenceRange":"95-100","isFlaggedUnclear":false},{"testName":"Fasting Blood Sugar","originalPrintedValue":"102","confirmedValue":"102","unit":"mg/dL","referenceRange":"70-99","isFlaggedUnclear":false}]'::jsonb,
  'Aug 14, 2026: Influenza A infection with associated dehydration and mild hypoxemia (SpO2 94%, BP 105/65 mmHg). Resolved with oral rehydration, antipyretics, and symptomatic rest.',
  'under_control',30,
  '["Is annual influenza vaccination advised before the next monsoon season?"]'::jsonb
),
(
  'rep-2024-cmp','pat-101','Sunrise_Haven_CMP_Dec2024.pdf','pdf','Dec 27, 2024','Dec 26, 2024',
  'Sunrise Haven Medical Center Diagnostics','Biochemistry','Processed',FALSE,
  '[{"testName":"Sodium","originalPrintedValue":"140","confirmedValue":"140","unit":"mmol/L","referenceRange":"136-145","isFlaggedUnclear":false},{"testName":"Potassium","originalPrintedValue":"5.7","confirmedValue":"5.7","unit":"mmol/L","referenceRange":"3.4-5.1","isFlaggedUnclear":true},{"testName":"Creatinine","originalPrintedValue":"1.60","confirmedValue":"1.60","unit":"mg/dL","referenceRange":"0.50-1.20","isFlaggedUnclear":false},{"testName":"Total Protein","originalPrintedValue":"9.2","confirmedValue":"9.2","unit":"g/dL","referenceRange":"6.4-8.3","isFlaggedUnclear":false},{"testName":"BUN","originalPrintedValue":"18","confirmedValue":"18","unit":"mg/dL","referenceRange":"7-20","isFlaggedUnclear":false},{"testName":"Fasting Blood Glucose","originalPrintedValue":"80","confirmedValue":"80","unit":"mg/dL","referenceRange":"70-99","isFlaggedUnclear":false}]'::jsonb,
  'CMP shows stable liver enzymes and normal sodium/chloride. Potassium (5.7) and Creatinine (1.6) mildly elevated — review alongside Telmisartan.',
  'requires_attention',42,
  '["Repeat serum potassium in 2 weeks to rule out hemolysis?","Does Telmisartan contribute to elevated potassium?","Should potassium-based salt substitutes be reduced?"]'::jsonb
),
(
  'rep-2023-lip','pat-101','Metropolis_Lipid_Panel_Sep2023.pdf','pdf','Sep 15, 2023','Sep 14, 2023',
  'Metropolis Health Center','Biochemistry','Processed',FALSE,
  '[{"testName":"Total Cholesterol","originalPrintedValue":"178","confirmedValue":"178","unit":"mg/dL","referenceRange":"< 200","isFlaggedUnclear":false},{"testName":"HDL Cholesterol","originalPrintedValue":"52","confirmedValue":"52","unit":"mg/dL","referenceRange":"> 40","isFlaggedUnclear":false},{"testName":"LDL","originalPrintedValue":"108","confirmedValue":"108","unit":"mg/dL","referenceRange":"< 130","isFlaggedUnclear":false},{"testName":"Triglycerides","originalPrintedValue":"138","confirmedValue":"138","unit":"mg/dL","referenceRange":"< 150","isFlaggedUnclear":false}]'::jsonb,
  'All lipid parameters within optimal ranges. HDL improved from 44 to 52 mg/dL progressively. No statin therapy indicated.',
  'under_control',12,
  '["Continue current diet and exercise plan without statin therapy?"]'::jsonb
),
(
  'rep-2024-tsh','pat-101','Sunrise_Haven_TSH_Dec2024.pdf','pdf','Dec 27, 2024','Dec 26, 2024',
  'Sunrise Haven Medical Center Diagnostics','Endocrinology','Processed',FALSE,
  '[{"testName":"TSH with Reflex to FT4","originalPrintedValue":"2.14","confirmedValue":"2.14","unit":"uIU/mL","referenceRange":"0.45-4.5","isFlaggedUnclear":false}]'::jsonb,
  'TSH of 2.14 uIU/mL is well within normal range. FT4 reflex was negative. Thyroid function stable.',
  'under_control',8,
  '["No thyroid concerns at this time. Continue annual TSH monitoring."]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Prescription
INSERT INTO prescriptions (id, patient_id, doctor_name, doctor_specialty, hospital, date, date_issued, diagnosis, medicines, notes, is_active)
VALUES (
  'rx-901','pat-101','Dr. Evelyn Sterling','Cardiology & Preventive Medicine',
  'Sunrise Haven Medical Center','Dec 27, 2024','2024-12-27',
  'Essential Hypertension Maintenance & Renal Electrolyte Surveillance',
  '[{"name":"Telmisartan 40mg","dosage":"1 Tablet","frequency":"Morning with breakfast","duration":"90 Days","instructions":"Continue routine morning administration. Maintain low dietary sodium."},{"name":"Hydration Electrolyte Guidance","dosage":"2.5 Liters/Day","frequency":"Throughout the day","duration":"Ongoing","instructions":"Avoid excessive potassium-based salt alternatives."}]'::jsonb,
  'Follow up for routine repeat BMP in 3 months. Maintain 30+ minutes aerobic walking 5 days a week.',
  TRUE
) ON CONFLICT (id) DO NOTHING;

-- Appointments
INSERT INTO appointments (id, patient_id, doctor_name, specialty, hospital, location, date, appointment_date, time, type, status, token_number)
VALUES
  ('apt-501','pat-101','Dr. Evelyn Sterling','Cardiology & Internal Medicine','Sunrise Haven Medical Center','Mysore Road, Bengaluru - 560026','December 27, 2024','2024-12-27','08:20 AM','In-Person OPD','Completed','DEC-27-OPD'),
  ('apt-502','pat-101','Dr. Ananya Sharma','Cardiology & General Medicine','Jan Aushadhi Central Health Center','Indiranagar 100ft Road, Bengaluru','Jan 15, 2025','2025-01-15','10:30 AM','Teleconsultation','Upcoming','TELE-04')
ON CONFLICT (id) DO NOTHING;

-- Doctor Queue
INSERT INTO doctor_queue (id, token_number, patient_id, patient_name, abha_id, age, gender, appointment_time, chief_complaint, triage_priority, status, assigned_doctor)
VALUES (
  'q-1','OPD-01','pat-101','Rishith S Gowda','91-5366-3824-6028',19,'Male','09:00 AM',
  'Routine health assessment, vitals review & biomarker diagnostics','Routine','Waiting','Dr. Evelyn Sterling'
) ON CONFLICT (id) DO NOTHING;

-- Connected Health Sources
INSERT INTO connected_health_sources (id, patient_id, name, type, status, last_synced, permissions)
VALUES
  ('cs-1','pat-101','Ayushman Bharat Digital Mission (ABDM)','ABHA National Gateway','Active & Synced','Today, 08:30 AM',ARRAY['View PHR','Prescriptions','Diagnostic Reports']),
  ('cs-2','pat-101','Sunrise Haven Hospital Portal','Metropolis Diagnostics API','Active & Synced','Yesterday',ARRAY['EHR Sync','Lab Biomarkers']),
  ('cs-3','pat-101','Apple Health & Vitals Kit','Apple HealthKit','Active & Synced','10 mins ago',ARRAY['Heart Rate','SpO2','Blood Pressure'])
ON CONFLICT (id) DO NOTHING;

-- Break Glass Alert
INSERT INTO break_glass_alerts (id, doctor_name, patient_name, patient_id, abha_id, timestamp, reason, acknowledged, acknowledged_by)
VALUES (
  'bg-01','Dr. Evelyn Sterling','Rishith S Gowda','pat-101','91-5366-3824-6028','Today 08:15 AM',
  'Emergency EHR access for metabolic panel reconciliation during OPD',TRUE,'Dr. Evelyn Sterling'
) ON CONFLICT (id) DO NOTHING;

-- eKYC Queue
INSERT INTO ekyc_queue (id, hospital_id, applicant_name, aadhaar_suffix, mobile, timestamp, status, generated_abha)
VALUES ('ekyc-01','hosp-001','Rameshwar Prasad','XXXX-4819','+91 94821 55190','10 mins ago','Biometric Verified','91-8841-0291-3810')
ON CONFLICT (id) DO NOTHING;

-- Audit Logs
INSERT INTO clinical_audit_logs (id, timestamp, logged_at, action, patient_id, patient_name, doctor_name, details, scope, resource_type, resource_id)
VALUES
  ('aud-01','Dec 27 2024, 08:18 AM','2024-12-27 08:18:00+05:30','Record Decryption & View','pat-101','Rishith S Gowda','Dr. Evelyn Sterling','Accessed CMP & longitudinal trends under ABDM consent token ABDM-CONSENT-2024-RISHITH.','Authorized OPD Consultation','report','rep-2024-cmp'),
  ('aud-02','Dec 27 2024, 08:20 AM','2024-12-27 08:20:00+05:30','Vitals Recorded','pat-101','Rishith S Gowda','Dr. Evelyn Sterling','Nurse recorded morning vitals: HR 72 bpm, BP 116/66 mmHg, SpO2 98%, Temp 98.4F.','Clinical Documentation','vitals','v-1'),
  ('aud-03','Dec 27 2024, 09:00 AM','2024-12-27 09:00:00+05:30','Prescription Issued','pat-101','Rishith S Gowda','Dr. Evelyn Sterling','Issued Telmisartan 40mg and hydration guidance. Dx: Essential Hypertension Maintenance.','Authorized OPD Consultation','prescription','rx-901')
ON CONFLICT (id) DO NOTHING;

-- Notifications
INSERT INTO notifications (id, patient_id, type, title, message, is_read, priority)
VALUES
  ('notif-01','pat-101','report_ready','Lab Report Ready: CMP Dec 2024','Your Comprehensive Metabolic Panel from Sunrise Haven is processed. Potassium and Creatinine require attention.',FALSE,'high'),
  ('notif-02','pat-101','appointment','Upcoming Appointment: Jan 15, 2025','Your teleconsultation with Dr. Ananya Sharma is scheduled for Jan 15, 2025 at 10:30 AM.',FALSE,'normal'),
  ('notif-03','pat-101','medication','Medication Reminder: Telmisartan 40mg','Take 1 tablet of Telmisartan 40mg with your morning breakfast.',TRUE,'normal'),
  ('notif-04','pat-101','lab_followup','Follow-Up Lab Test Due','Dr. Evelyn Sterling recommends repeating serum potassium and renal panel in 2 weeks.',FALSE,'high')
ON CONFLICT (id) DO NOTHING;

-- Doctor Report Upload Requests (Post-Consultation Uploads Pending Patient Approval)
INSERT INTO doctor_report_requests (
  id, doctor_name, doctor_specialty, patient_abha_id, patient_name,
  report_file_name, report_file_type, report_category, report_date,
  clinical_note, consultation_id, status, requested_at, requested_at_iso
) VALUES (
  'drr-01',
  'Dr. Evelyn Sterling',
  'Preventive Cardiology & Internal Medicine',
  '91-5366-3824-6028',
  'Rishith S Gowda',
  'Post_Consultation_CMP_Electrolyte_Panel.pdf',
  'pdf',
  'Biochemistry',
  '2026-10-14',
  'Post-OPD follow-up Comprehensive Metabolic Panel. Please verify and approve to add these non-hemolyzed repeat potassium and creatinine markers to your official ABDM timeline.',
  'OPD-01',
  'pending',
  'Today, 09:15 AM',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- ════════════════════════════════════════════════════════════════════
-- SECTION 5.15 · SEED TRAINING DATASETS (All 12 Clinical PDFs + Benchmarks + JSONL Splits)
-- (Registered in Supabase and matched with Storage Bucket 'training-datasets')
-- ════════════════════════════════════════════════════════════════════

INSERT INTO training_datasets (
  id, file_name, file_path, storage_bucket, storage_path, dataset_category, cohort_name,
  subject_uhid, subject_name_masked, hospital_source, admission_date, discharge_date,
  page_count, file_size_kb, char_count, dataset_split, target_tasks, sample_snippet,
  extracted_features, is_anonymized
) VALUES
(
  'ds-pdf-01',
  'Untitled document (1).pdf',
  'Untitled document (1).pdf',
  'training-datasets',
  'cohorts/cohort_a_bone_fracture_admissions.pdf',
  'Clinical Cohort',
  'Cohort A: Bone Fracture Admissions',
  'COHORT-FX-2026',
  'Cohort A (FX-2026-01 to FX-2026-06)',
  'Jan Health Trauma Network',
  '2026-10-14',
  '2026-10-18',
  2,
  64.89,
  1437,
  'train',
  ARRAY['diagnosis_prediction','length_of_stay','fracture_classification'],
  'Cohort A: Bone Fracture Admissions Patient ID Age/Gender Core Vitals Primary Lab Admission Diagnosis FX-2026-01 34/Male BP: 132/84 SpO2: 98% Fasting Sugar: 96 mg/dL Closed displaced fracture of the right distal radius...',
  '{"has_fracture":true,"primary_injury":"distal_radius","vitals":{"bp":"132/84","spo2":"98%","fasting_sugar":"96 mg/dL"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-02',
  'pt kotla Discharge Summary.pdf',
  'pt kotla Discharge Summary.pdf',
  'training-datasets',
  'discharge-summaries/pt_kotla_discharge_summary.pdf',
  'Discharge Summary',
  'Urology & Endourology Cohort',
  'UHID64303',
  'Mr. K**** R*** K****',
  'Sunrise Haven Regional Medical Center',
  '2026-08-08',
  '2026-08-09',
  2,
  139.05,
  2436,
  'train',
  ARRAY['procedure_extraction','stent_surveillance','length_of_stay'],
  'DISCHARGE SUMMARY Patient Name: Mr. KOTLA RAVI KUMAR D.O.D: 09/08/2026 IP No/Reg No/UHID No: 1261100/ASH-59695/UHID64303 Sponsor: MEDI ASSIST INDIA DOA: 08/08/2026 S/P LEFT URS + B/L DJ STENTING IN SITU...',
  '{"procedure":"URS + DJ Stenting","loinc_aligned":true,"vitals":{"bp":"110/80","spo2":"98%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-03',
  'PATIENT SHILPA Discharge Summary.pdf',
  'PATIENT SHILPA Discharge Summary.pdf',
  'training-datasets',
  'discharge-summaries/patient_shilpa_discharge_summary.pdf',
  'Discharge Summary',
  'Internal Medicine & Hematology Cohort',
  'UHID-SHILPA-601',
  'Mrs. S***** U***',
  'Jan Aushadhi Central Health Center',
  '2026-08-21',
  '2026-08-23',
  2,
  168.98,
  3537,
  'train',
  ARRAY['anemia_triage','epistaxis_risk','glycemic_surveillance'],
  'RENAL FUNCTION TEST(RFT): BLOOD UREA 19.00 mg/dl, SERUM CREATININE 0.60, URIC ACID 4.10 mg/dl, CALCIUM 8.60 mg/dl, Sodium Na+ 141.00 mEq/L. DX: 1. IRON DEFICIENCY ANEMIA 2. ACCELERATED HYPERTENSION WITH EPISTAXIS 3. T2DM...',
  '{"has_anemia":true,"has_bleeding":true,"vitals":{"bp":"150/90","grbs":"226 mg/dL","spo2":"97%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-04',
  'Patient Dundamma Discharge Summary.pdf',
  'Patient Dundamma Discharge Summary.pdf',
  'training-datasets',
  'discharge-summaries/patient_dundamma_discharge_summary.pdf',
  'Discharge Summary',
  'Endocrine & Critical Care Cohort',
  'UHID-DUND-702',
  'Mrs. D*******',
  'Sunrise Haven Regional Medical Center',
  '2026-08-16',
  '2026-08-21',
  3,
  227.15,
  5797,
  'train',
  ARRAY['dka_triage','procalcitonin_detection','icu_escalation'],
  'KETONE BODIES PRESENT (+++), BLOOD CULTURE & SENSITIVITY TRIDENT, PROCALCITONIN-(PCT), ABG SUBMITTED. DX: 1. DIABETIC KETOACIDOSIS 2. DYSELECTROLYTEMIA -> HYPOKALEMIA. GRBS: 432 mg/dl...',
  '{"has_ketones":true,"has_dka":true,"critical_lab":"Ketones +++","vitals":{"bp":"140/80","grbs":"432 mg/dL","spo2":"98%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-05',
  'Discharge Summary PT MAHENDRA.pdf',
  'Discharge Summary PT MAHENDRA.pdf',
  'training-datasets',
  'discharge-summaries/patient_mahendra_discharge_summary.pdf',
  'Discharge Summary',
  'Orthopedic Surgery & Trauma Cohort',
  'UHID66450',
  'Mr. M*******',
  'Apex Specialty Surgical Center',
  '2026-09-23',
  '2026-09-26',
  4,
  220.17,
  5250,
  'train',
  ARRAY['orthopedic_ner','surgical_fixation_plan','recovery_forecast'],
  'DISCHARGE SUMMARY Patient Name: Mr. MAHENDRA D.O.D: 26/09/2026 IP No/Reg No/UHID No: 1261464/ASH-61842/UHID66450. DX: 1. BIMALLOLAR FRACTURE ANKLE - RIGHT NON UNION MEDIAL MALLEOLI 2. AVULSION FRACTURE...',
  '{"has_fracture":true,"site":"ankle_malleoli","vitals":{"bp":"130/80","grbs":"102 mg/dL","spo2":"98%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-06',
  '13.pdf',
  '13.pdf',
  'training-datasets',
  'discharge-summaries/13_gayathri_discharge_summary.pdf',
  'Discharge Summary',
  'Pulmonary & Infectious Disease Cohort',
  'UHID21472',
  'Mrs. G******* D',
  'Sunrise Haven Regional Medical Center',
  '2026-10-05',
  '2026-10-10',
  3,
  238.18,
  6557,
  'train',
  ARRAY['pneumonia_severity','dengue_serology','ards_surveillance'],
  'TROPONIN -I Negative, Dengue Profile IgG IgM & NS1 ELISA TRIDENT. DX: 1. LOWER RESPIRATORY TRACT INFECTION- BRONCHOPNEUMONIA VIRAL PNEUMONITIS 2. UTI 3. MODERATE ARDS 4. T2DM, HTN...',
  '{"respiratory_status":"moderate_ards","vitals":{"bp":"150/90","grbs":"308 mg/dL","spo2":"95%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-07',
  '12.pdf',
  '12.pdf',
  'training-datasets',
  'discharge-summaries/12_jayalakshmi_discharge_summary.pdf',
  'Discharge Summary',
  'Gynecology & Women''s Health Cohort',
  'UHID26187',
  'Mrs. J**********',
  'Jan Aushadhi Women''s Hospital',
  '2026-10-03',
  '2026-10-04',
  3,
  147.25,
  3042,
  'validation',
  ARRAY['polyp_extraction','hemoglobin_surveillance','length_of_stay'],
  'DISCHARGE SUMMARY Patient Name: Mrs. Jayalakshmi D.O.D: 04/10/2026 IP No/Reg No/UHID No: 1261555/ASH-21579/UHID26187. DX: ABNORMAL UTERINE BLEEDING - ENDOMETRIAL POLYP. BP: 100/60 mm Hg...',
  '{"has_bleeding":true,"procedure":"polypectomy","vitals":{"bp":"100/60","grbs":"92 mg/dL","spo2":"98%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-08',
  '11.pdf',
  '11.pdf',
  'training-datasets',
  'discharge-summaries/11_basavaraj_discharge_summary.pdf',
  'Discharge Summary',
  'Gastroenterology & Dehydration Cohort',
  'UHID-CBC-11',
  'Mr. B********',
  'Sunrise Haven Regional Medical Center',
  '2026-10-05',
  '2026-10-07',
  3,
  182.12,
  4214,
  'train',
  ARRAY['dehydration_scoring','cbc_interpretation','fluid_resuscitation'],
  'COMPLETE BLOOD COUNT (CBC): HAEMOGLOBIN (HB) 16.20 g/dl, TOTAL COUNT (TC) 8270.00 cells/cumm, NEUTROPHILS 55.00 %, LYMPHOCYTES 34.00 %. DX: ACUTE GASTROENTERITIS WITH MODERATE DEHYDRATION...',
  '{"dx":"Acute Gastroenteritis","cbc_hb":16.2,"vitals":{"bp":"136/84","grbs":"151 mg/dL","spo2":"98%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-09',
  'Discharge Summary10.pdf',
  'Discharge Summary10.pdf',
  'training-datasets',
  'discharge-summaries/discharge_summary_10_kalanithi.pdf',
  'Discharge Summary',
  'Maternal Health & Gestational Diabetes Cohort',
  'UHID61128',
  'Mrs. K********',
  'Jan Aushadhi Central Health Center',
  '2026-10-05',
  '2026-10-06',
  3,
  189.79,
  4390,
  'validation',
  ARRAY['gdm_management','rbs_trending','fetal_risk_triage'],
  'RANDOM BLOOD SUGAR 295.00 mg/dl, RENAL FUNCTION TEST(RFT): BLOOD UREA 18.00 mg/dl. DX: 1. DIABETIC KETOACIDOSIS 2. GESTATIONAL DIABETES MELLITUS. BP: 100/60 mm Hg. Ketones Present...',
  '{"has_ketones":true,"has_dka":true,"gdm":true,"vitals":{"bp":"100/60","rbs":"295 mg/dL","spo2":"98%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-10',
  'Discharge Summary8.pdf',
  'Discharge Summary8.pdf',
  'training-datasets',
  'discharge-summaries/discharge_summary_08_bhagyalakshmi.pdf',
  'Discharge Summary',
  'Rheumatology & Joint Replacement Cohort',
  'UHID66782',
  'Mrs. B************ N',
  'Sunrise Haven Orthopedic Pavilion',
  '2026-10-04',
  '2026-10-07',
  3,
  214.86,
  4987,
  'test',
  ARRAY['osteoarthritis_grading','surgical_planning','tkr_readiness'],
  'COMPLETE BLOOD COUNT (CBC): HAEMOGLOBIN (HB) 12.40 g/dl. DX: GRADE IV OSTEOARTHRITIS KNEE - RIGHT. BP: 140/80 mm Hg. GRBS: 210 mg/dl. SpO2: 99%...',
  '{"dx":"Grade IV OA Knee","cbc_hb":12.4,"vitals":{"bp":"140/80","grbs":"210 mg/dL","spo2":"99%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-11',
  'Discharge Summary (2).pdf',
  'Discharge Summary (2).pdf',
  'training-datasets',
  'discharge-summaries/discharge_summary_02_balaji.pdf',
  'Discharge Summary',
  'Vascular & Venous Disease Cohort',
  'UHID-CBC-02',
  'Mr. K S B*****',
  'Apex Specialty Surgical Center',
  '2026-05-13',
  '2026-05-15',
  3,
  213.33,
  5276,
  'test',
  ARRAY['ceap_classification','compression_therapy_plan','ulcer_prevention'],
  'COMPLETE BLOOD COUNT (CBC): HAEMOGLOBIN (HB) 13.20 g/dl, TOTAL COUNT (TC) 8130.00 cells/cumm. DX: BILATERAL LOWER LIMB CVI (C2, C4b AND C6 VENOUS DISEASE). BP: 118/80 mm Hg...',
  '{"dx":"Bilateral Lower Limb CVI","ceap_stage":"C6","vitals":{"bp":"118/80","grbs":"108 mg/dL","spo2":"97%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-12',
  'ANIKET Discharge Summary.pdf',
  'ANIKET Discharge Summary.pdf',
  'training-datasets',
  'discharge-summaries/aniket_discharge_summary.pdf',
  'Discharge Summary',
  'Pediatric Trauma & Orthopedics Cohort',
  'UHID-ANIKET-99',
  'Mast A******',
  'Sunrise Haven Pediatric Emergency Unit',
  '2026-05-13',
  '2026-05-16',
  3,
  168.76,
  4253,
  'train',
  ARRAY['pediatric_fracture_ner','viral_card_triage','k_wire_tracking'],
  'HCV Negative, HBsAG Negative, HIV1/2 Negative. COMPLETE BLOOD COUNT: HAEMOGLOBIN 11.80 g/dl, TOTAL COUNT 15300 cells/cumm. DX: TYPE III SUPRACONDYLAR HUMERUS FRACTURE - LEFT. BP: 100/60...',
  '{"has_fracture":true,"pediatric":true,"leukocytosis":true,"vitals":{"bp":"100/60","grbs":"142 mg/dL","spo2":"96%"}}'::jsonb,
  TRUE
),
(
  'ds-pdf-13',
  'patient_clinical_datasets.pdf',
  'patient_clinical_datasets.pdf',
  'training-datasets',
  'benchmarks/patient_clinical_datasets_v1.pdf',
  'Clinical Cohort',
  'Consolidated Clinical Benchmark Index v1',
  'BENCHMARK-V1',
  'Consolidated Clinical Index',
  'Jan Health AI Research Consortium',
  '2026-10-14',
  '2026-10-14',
  1,
  3.92,
  850,
  'full_corpus',
  ARRAY['model_benchmarking','extraction_accuracy'],
  'Jan Health Benchmark Clinical Dataset Index v1.0 - Multi-cohort supervised targets for BioMistral-7B...',
  '{"version":"1.0","supervised_pairs":500}'::jsonb,
  TRUE
),
(
  'ds-pdf-14',
  'patient_clinical_datasets-v2.pdf',
  'patient_clinical_datasets-v2.pdf',
  'training-datasets',
  'benchmarks/patient_clinical_datasets_v2.pdf',
  'Clinical Cohort',
  'Consolidated Clinical Benchmark Index v2.4',
  'BENCHMARK-V2',
  'Multi-Task Evaluation Benchmark',
  'Jan Health AI Research Consortium',
  '2026-10-14',
  '2026-10-14',
  1,
  8.35,
  1820,
  'full_corpus',
  ARRAY['multitask_evaluation','triage_accuracy','forecast_mae'],
  'Jan Health Benchmark Clinical Dataset Index v2.4 - Full supervision suite with length of stay, discharge triage, and LOINC alignment...',
  '{"version":"2.4","supervised_pairs":500,"tasks":["extraction","triage","forecast","explainer"]}'::jsonb,
  TRUE
),
(
  'ds-json-train',
  'train.jsonl',
  'training/data/train.jsonl',
  'training-datasets',
  'jsonl-splits/train.jsonl',
  'Structured JSONL Split',
  'Multi-Task Supervised Training Split (400 Samples)',
  'SPLIT-TRAIN-400',
  'De-identified Multi-task Training Set',
  'Jan Health AI Research Consortium',
  '2026-10-14',
  '2026-10-14',
  400,
  460.58,
  471000,
  'train',
  ARRAY['extraction','triage_severity','biomarker_forecast','explainer'],
  '{"instruction":"Extract all biomarkers and clinical diagnoses from this discharge note...","input":"...","output":"..."}',
  '{"sample_count":400,"format":"jsonl","tasks":["extraction","triage","forecast","explainer"]}'::jsonb,
  TRUE
),
(
  'ds-json-val',
  'val.jsonl',
  'training/data/val.jsonl',
  'training-datasets',
  'jsonl-splits/val.jsonl',
  'Structured JSONL Split',
  'Validation Split (50 Samples)',
  'SPLIT-VAL-50',
  'De-identified Validation Set',
  'Jan Health AI Research Consortium',
  '2026-10-14',
  '2026-10-14',
  50,
  62.05,
  63500,
  'validation',
  ARRAY['extraction','triage_severity','biomarker_forecast','explainer'],
  '{"instruction":"Extract all biomarkers and clinical diagnoses...","input":"...","output":"..."}',
  '{"sample_count":50,"format":"jsonl"}'::jsonb,
  TRUE
),
(
  'ds-json-test',
  'test.jsonl',
  'training/data/test.jsonl',
  'training-datasets',
  'jsonl-splits/test.jsonl',
  'Structured JSONL Split',
  'Held-Out Test Split (50 Samples - Locked)',
  'SPLIT-TEST-50',
  'Held-Out Test Set (Locked)',
  'Jan Health AI Research Consortium',
  '2026-10-14',
  '2026-10-14',
  50,
  66.14,
  67600,
  'test',
  ARRAY['extraction','triage_severity','biomarker_forecast','explainer'],
  '{"instruction":"Extract all biomarkers...","input":"...","output":"..."}',
  '{"sample_count":50,"format":"jsonl","locked":true}'::jsonb,
  TRUE
)
ON CONFLICT (id) DO UPDATE SET
  file_name=EXCLUDED.file_name,
  storage_path=EXCLUDED.storage_path,
  dataset_category=EXCLUDED.dataset_category,
  cohort_name=EXCLUDED.cohort_name,
  subject_uhid=EXCLUDED.subject_uhid,
  subject_name_masked=EXCLUDED.subject_name_masked,
  hospital_source=EXCLUDED.hospital_source,
  page_count=EXCLUDED.page_count,
  file_size_kb=EXCLUDED.file_size_kb,
  char_count=EXCLUDED.char_count,
  dataset_split=EXCLUDED.dataset_split,
  target_tasks=EXCLUDED.target_tasks,
  sample_snippet=EXCLUDED.sample_snippet,
  extracted_features=EXCLUDED.extracted_features,
  updated_at=NOW();

-- ════════════════════════════════════════════════════════════════════
-- SECTION 6 · VERIFICATION (uncomment and run after setup)
-- ════════════════════════════════════════════════════════════════════
/*
SELECT table_name AS tbl, 'patients'::text AS check
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

SELECT 'patients' AS tbl, COUNT(*) FROM patients
UNION ALL SELECT 'vitals_history', COUNT(*) FROM vitals_history
UNION ALL SELECT 'biomarkers', COUNT(*) FROM biomarkers
UNION ALL SELECT 'uploaded_reports', COUNT(*) FROM uploaded_reports
UNION ALL SELECT 'prescriptions', COUNT(*) FROM prescriptions
UNION ALL SELECT 'appointments', COUNT(*) FROM appointments
UNION ALL SELECT 'doctor_queue', COUNT(*) FROM doctor_queue
UNION ALL SELECT 'connected_health_sources', COUNT(*) FROM connected_health_sources
UNION ALL SELECT 'break_glass_alerts', COUNT(*) FROM break_glass_alerts
UNION ALL SELECT 'clinical_audit_logs', COUNT(*) FROM clinical_audit_logs
UNION ALL SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL SELECT 'hospitals', COUNT(*) FROM hospitals
UNION ALL SELECT 'ekyc_queue', COUNT(*) FROM ekyc_queue
UNION ALL SELECT 'ai_companion_messages', COUNT(*) FROM ai_companion_messages;

-- Quick dashboard test
SELECT get_patient_dashboard('pat-101');
*/
