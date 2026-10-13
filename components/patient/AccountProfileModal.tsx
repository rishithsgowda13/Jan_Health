"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  User,
  Shield,
  Download,
  Trash2,
  Globe,
  Sliders,
  Users,
  PhoneCall,
  Activity,
  Heart,
  CheckCircle2,
  AlertTriangle,
  X,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const AccountProfileModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const {
    patient,
    updatePatientProfile,
    exportRequested,
    requestDataExport,
    deletionRequested,
    requestDataDeletion,
  } = useGlobalState();

  const [activeTab, setActiveTab] = useState<"profile" | "history" | "connected" | "privacy">("profile");

  // Form states
  const [name, setName] = useState(patient.name);
  const [dob, setDob] = useState(patient.dateOfBirth);
  const [gender, setGender] = useState(patient.gender);
  const [phone, setPhone] = useState(patient.phone);
  const [email, setEmail] = useState(patient.email);
  const [language, setLanguage] = useState(patient.preferredLanguage);
  const [units, setUnits] = useState(patient.preferredUnits);
  const [contrast, setContrast] = useState(patient.accessibilityHighContrast);
  const [emergencyName, setEmergencyName] = useState(patient.emergencyContact.name);
  const [emergencyPhone, setEmergencyPhone] = useState(patient.emergencyContact.phone);

  if (!isOpen) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updatePatientProfile({
      name,
      dateOfBirth: dob,
      gender,
      phone,
      email,
      preferredLanguage: language,
      preferredUnits: units,
      accessibilityHighContrast: contrast,
      emergencyContact: {
        ...patient.emergencyContact,
        name: emergencyName,
        phone: emergencyPhone,
      },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-2xl border border-emerald-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Account & Personal Health Profile</h3>
              <p className="text-xs text-slate-500">ABHA National Health ID: {patient.abhaId}</p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1 border-b border-emerald-50 mt-3 pt-1 text-xs">
          <button
            onClick={() => setActiveTab("profile")}
            className={`px-3 py-2 font-bold border-b-2 transition-all ${
              activeTab === "profile"
                ? "border-emerald-600 text-emerald-800"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Personal & Preferences
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-3 py-2 font-bold border-b-2 transition-all ${
              activeTab === "history"
                ? "border-emerald-600 text-emerald-800"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Medical & Family History
          </button>
          <button
            onClick={() => setActiveTab("connected")}
            className={`px-3 py-2 font-bold border-b-2 transition-all ${
              activeTab === "connected"
                ? "border-emerald-600 text-emerald-800"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Connected Data Sources ({patient.connectedSources.length})
          </button>
          <button
            onClick={() => setActiveTab("privacy")}
            className={`px-3 py-2 font-bold border-b-2 transition-all ${
              activeTab === "privacy"
                ? "border-emerald-600 text-emerald-800"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Data Privacy & Export
          </button>
        </div>

        {/* Tab 1: Profile & Preferences */}
        {activeTab === "profile" && (
          <form onSubmit={handleSaveProfile} className="space-y-4 mt-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Sex (where clinically relevant)</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg bg-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg"
                  required
                />
              </div>
            </div>

            {/* Language & Units Preferences */}
            <div className="pt-2 border-t border-emerald-50 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  Preferred Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg bg-white"
                >
                  <option value="English (UK / IN)">English (UK / IN)</option>
                  <option value="Hindi (हिंदी)">Hindi (हिंदी)</option>
                  <option value="Kannada (ಕನ್ನಡ)">Kannada (ಕನ್ನಡ)</option>
                  <option value="Tamil (தமிழ்)">Tamil (தமிழ்)</option>
                  <option value="Telugu (తెలుగు)">Telugu (తెలుగు)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1 flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-emerald-600" />
                  Biomarker Units
                </label>
                <select
                  value={units}
                  onChange={(e) => setUnits(e.target.value as any)}
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg bg-white"
                >
                  <option value="Metric (mg/dL, mmol/L)">Metric (mg/dL, mmol/L)</option>
                  <option value="US Standard">US Standard</option>
                </select>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="pt-2 border-t border-emerald-50">
              <label className="font-semibold text-slate-700 block mb-1 flex items-center gap-1">
                <PhoneCall className="w-3.5 h-3.5 text-rose-600" />
                Emergency Contact Details
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  placeholder="Contact Name (e.g. Pooja Verma)"
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg"
                />
                <input
                  type="text"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  placeholder="Emergency Phone"
                  className="w-full px-3 py-2 border border-emerald-200 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                Save Profile
              </Button>
            </div>
          </form>
        )}

        {/* Tab 2: Medical & Family History */}
        {activeTab === "history" && (
          <div className="space-y-4 mt-4 text-xs">
            <div>
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                Existing Chronic Conditions & Allergies
              </h4>
              <div className="flex flex-wrap gap-2">
                {patient.chronicConditions.map((c) => (
                  <span
                    key={c}
                    className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg font-medium"
                  >
                    ● {c}
                  </span>
                ))}
                {patient.allergies.map((all) => (
                  <span
                    key={all}
                    className="bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg font-medium"
                  >
                    ⚠️ Allergy: {all}
                  </span>
                ))}
              </div>
            </div>

            {/* Family Medical History */}
            <div className="pt-3 border-t border-emerald-50">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5 mb-2">
                <Users className="w-4 h-4 text-emerald-600" />
                Documented Family Medical History
              </h4>
              <div className="space-y-2">
                {patient.familyHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50/70 rounded-xl border border-slate-100 flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-800">{item.relation}:</span>{" "}
                      <span className="text-slate-700">{item.condition}</span>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.notes}</p>
                    </div>
                    {item.ageOfOnset && (
                      <span className="text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                        Onset: {item.ageOfOnset} yrs
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Connected Data Sources */}
        {activeTab === "connected" && (
          <div className="space-y-3 mt-4 text-xs">
            <p className="text-slate-600">
              Manage external EHR repositories, health devices, and diagnostic portals connected via ABDM:
            </p>

            {patient.connectedSources.map((source) => (
              <div
                key={source.id}
                className="p-3.5 bg-white rounded-xl border border-emerald-100 shadow-xs flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900">{source.name}</span>
                    <Badge variant="brand" className="text-[10px]">
                      {source.status}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Type: {source.type} · Last synced: {source.lastSynced}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {source.permissions.map((p) => (
                      <span
                        key={p}
                        className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px]"
                      >
                        ✓ {p}
                      </span>
                    ))}
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => alert(`Configuring permissions for ${source.name}`)}
                  className="text-xs h-8 border-slate-200"
                >
                  Manage
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Data Privacy & Export / Deletion (Section A) */}
        {activeTab === "privacy" && (
          <div className="space-y-4 mt-4 text-xs">
            <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-200 text-emerald-950 space-y-2">
              <div className="flex items-center space-x-2 font-bold text-sm">
                <Shield className="w-4 h-4 text-emerald-700" />
                <span>Patient Data Sovereignty & Consent Policy</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                You maintain strict legal ownership over all diagnostic reports, extracted biomarkers, and consultation logs. We enforce zero data monetization and end-to-end cryptographic hashing aligned with Ayushman Bharat Digital Mission (ABDM).
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between p-3.5 border border-slate-200 rounded-xl bg-slate-50/50">
                <div>
                  <h4 className="font-bold text-slate-900">Download Complete PHR Data Archive</h4>
                  <p className="text-[11px] text-slate-500">
                    Export all uploaded PDFs, raw biometric telemetry, and doctor prescriptions in standard FHIR / JSON.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={requestDataExport}
                  disabled={exportRequested}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs shrink-0"
                >
                  <Download className="w-3.5 h-3.5 mr-1" />
                  {exportRequested ? "Archive Ready (Sent)" : "Export Archive"}
                </Button>
              </div>

              <div className="flex items-center justify-between p-3.5 border border-rose-200 rounded-xl bg-rose-50/40">
                <div>
                  <h4 className="font-bold text-rose-900">Request Permanent Account & Record Deletion</h4>
                  <p className="text-[11px] text-rose-700">
                    Purge all records subject to statutory clinical record retention regulations.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={requestDataDeletion}
                  disabled={deletionRequested}
                  className="text-xs shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  {deletionRequested ? "Deletion Registered" : "Request Deletion"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
