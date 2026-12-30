<div align="center">

# 🏥 Jan Health

**One patient. One connected health record.**

A multi-role digital health workspace unifying patient lab reports, clinical triage, longitudinal biomarker trends, and doctor-ready consultation summaries. Built with Next.js, TypeScript, Python (`gemini-2.5-flash`), and Supabase.

![Next.js](https://img.shields.io/badge/Next.js-15.1.7-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7.3-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python-Gemini_2.5_Flash-3776AB?style=flat-square&logo=python&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%26_Storage-3ECF8E?style=flat-square&logo=supabase&logoColor=white)

</div>

---

## 🧩 Problem & Solution

**The Problem:** Patient medical histories are scattered across paper lab printouts, PDF discharge summaries, and disconnected clinic portals. Patients struggle to interpret flagged biomarkers or spot multi-year trends, while doctors lose valuable consultation time piecing together fragmented records.

**The Solution:** Jan Health consolidates lab reports, vitals, prescriptions, and clinical timelines into a single ABHA-linked workspace. Uploaded reports are structured into editable biomarker tables, triaged by an AI clinical agent (`gemini-2.5-flash` with a local rule-based fallback), synced to Supabase, and synthesized into plain-language patient explanations and concise doctor consultation summaries.

---

## ✨ Key Features

### Live Integrations
- **AI Report Triage (`ai_agent.py` + `/api/ai/agent`):** Classifies report text into `[NORMAL]`, `[WARNING]`, or `[CRITICAL]` using Google `gemini-2.5-flash`, returning plain-language explanations, flagged findings, and urgency guidance (with automatic fallback to a local rule-based parser in `lib/patientAiEngine.ts` if the API/key is unavailable).
- **AI Health Trend Forecasting:** Analyzes historical biomarker points across 3, 6, and 12 months via `gemini-2.5-flash` to project upcoming trends with an AI estimation disclaimer.
- **Doctor ABHA History Summarizer:** Synthesizes patient medical records by ABHA ID and target condition into a Condition Timeline, Past Treatments & Responses, and Recent Lab Highlights.
- **Supabase PostgreSQL & Storage Sync:** Persists patients, vitals, biomarkers, uploaded reports, prescriptions, and OPD queues via `supabase/schema.sql` and `lib/supabaseService.ts`, with in-app credential configuration (`SupabaseConfigModal.tsx`) and a bulk dataset upload script (`npm run upload:datasets`).

### Multi-Role Workspace & Simulated / Rule-Based Modules
- **Patient Portal (`components/patient/`):** Interactive biomarker panels, longitudinal charts, appointment prep, report upload & inline value verification, and multilingual voice/text Q&A (`en`, `hi`, `kn`, `ta`, `te`, `bn` via Web Speech API).
  - *Note:* Document upload parsing (`createClinicalDocFromFile`) uses a client-side clinical catalog and filename matching rather than a live OCR engine; users can edit extracted values before running live Gemini triage.
  - *Note:* Record-grounded Q&A (`lib/notebookLmMedicalEngine.ts`) uses rule-based keyword indexing over patient records with source citations.
- **Doctor & Hospital Portals (`components/doctor/`, `components/hospital/`):** OPD review queue, clinical reasoning view, consultation notes, hospital bed/triage operations, and a Model Training Studio UI—seeded with `mockDatabase.ts` and `doctorMockData.ts` when Supabase is not connected.
- **Role-Based Demo Authentication (`components/auth/AuthPage.tsx`):** Quick-demo login for Patient (`1` / `1`), Doctor (`2` / `2`), and Hospital Admin (`3` / `3`) managed in `GlobalStateContext.tsx` (simulated auth, not wired to live Supabase Auth).
- **Offline Multi-Task Model Training Pipeline (`training/`):** Python scripts (`dataset_builder.py`, `train_multitask_model.py`, `evaluate_benchmark.py`) for LOINC-standardized JSONL dataset generation and LoRA/QLoRA fine-tuning (e.g., `BioMistral-7B`).

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    U["Patient / Doctor UI<br/>(Next.js 15 + React 19)"] -->|"Upload Report / Query"| API["Next.js API Route<br/>(/api/ai/agent)"]
    U -->|"Edit & Sync Records"| SUPA["Supabase<br/>(PostgreSQL + Storage)"]
    U -.->|"Fallback when offline"| MOCK["Local State &<br/>mockDatabase.ts"]
    API -->|"Spawn Python CLI"| PY["ai_agent.py<br/>(Google GenAI SDK)"]
    PY -->|"gemini-2.5-flash"| GEM["Gemini API"]
    API -.->|"API unavailable"| RULE["Rule-Based Triage<br/>(patientAiEngine.ts)"]
    GEM -->|"Triage / Trends / Summary"| U
    SUPA -->|"Hydrate Records"| U
```

---

## 📁 Project Structure

```text
Jan-Health/
├── app/
│   ├── api/ai/agent/route.ts       # Next.js API bridge to ai_agent.py
│   ├── layout.tsx                  # Root layout & GlobalStateProvider
│   └── page.tsx                    # Auth gate & EmeraldAppShell entry
├── components/
│   ├── auth/                       # Demo role-based login & signup
│   ├── doctor/                     # OPD queue, clinical summary & AI history
│   ├── hospital/                   # Bed ops & Model Training Studio UI
│   ├── patient/                    # Upload/verify, biomarkers, trends & chat
│   ├── supabase/                   # In-app Supabase credential modal
│   └── ui/                         # Reusable UI primitives
├── lib/
│   ├── aiLanguageService.ts        # Multilingual phrases (6 languages)
│   ├── notebookLmMedicalEngine.ts  # Rule-based record-grounded Q&A
│   ├── patientAiEngine.ts          # Local rule-based clinical triage fallback
│   ├── supabaseClient.ts           # Supabase client & credential helper
│   └── supabaseService.ts          # DB & Storage CRUD operations
├── scripts/
│   └── uploadTrainingDatasetsToSupabase.mjs
├── supabase/
│   └── schema.sql                  # Full PostgreSQL schema, RLS & seed data
├── training/                       # Offline PyTorch/PEFT training pipeline
├── types/                          # TypeScript interfaces
├── ai_agent.py                     # Python Gemini 2.5 Flash AI agent (CLI / FastAPI)
├── GlobalStateContext.tsx          # App state, role switching & sync
├── mockDatabase.ts                 # Seed patient, biomarker & hospital data
└── package.json
```

---

## 🚀 Getting Started (Local Setup)

### Prerequisites
- **Node.js** 18+ and **npm**
- **Python** 3.10+ (required for `/api/ai/agent` → `ai_agent.py`)
- A **Supabase** project (optional; app runs with local mock data if unconfigured)
- A **Google Gemini API key** (`GEMINI_API_KEY`) for live AI triage, trends, and doctor summaries

### 1. Clone & Install Frontend Dependencies
```bash
git clone https://github.com/rishithsgowda13/Jan_Health.git
cd Jan_Health
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the project root (do not commit secrets):
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
GEMINI_API_KEY=your-gemini-api-key
```
*(Optional)* To initialize the database, paste [`./supabase/schema.sql`](./supabase/schema.sql) into your Supabase Dashboard **SQL Editor** and run it. To upload the sample training datasets to Supabase Storage, run:
```bash
npm run upload:datasets
```

### 3. Install Python AI Agent Dependencies
`app/api/ai/agent/route.ts` invokes `ai_agent.py` automatically via child process. Ensure Python has the Google GenAI SDK installed:
```bash
pip install google-genai python-dotenv
```
*(Optional)* You can also run `ai_agent.py` standalone as a FastAPI server (requires `fastapi` and `uvicorn`):
```bash
python ai_agent.py --serve --port 8000
```
*(Optional)* For offline LoRA/QLoRA model training scripts in `training/` (see [`./training/README.md`](./training/README.md)):
```bash
pip install -r training/requirements.txt
```

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) and use the quick-demo buttons on the login screen (`Patient`, `Doctor`, or `Hospital Operations`).

### Available npm Scripts
- `npm run dev` — Start Next.js development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run Next.js ESLint checks
- `npm run upload:datasets` — Upload sample PDFs & JSONL splits to Supabase Storage

---

## 📸 Screenshots & Demo

<!-- TODO: Add screenshots or 5-second demo GIF in ./assets/ -->
