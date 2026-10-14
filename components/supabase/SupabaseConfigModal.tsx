"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import {
  Database,
  CheckCircle2,
  AlertTriangle,
  X,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  Save,
  Trash2,
  Sparkles,
  Server,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getSupabaseCredentials,
  saveSupabaseCredentials,
  clearSupabaseCredentials,
  isSupabaseConfigured,
} from "@/lib/supabaseClient";
import {
  testSupabaseConnection,
  seedSupabaseWithInitialData,
  SupabaseHealthResult,
} from "@/lib/supabaseService";
import { useGlobalState } from "@/GlobalStateContext";

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { refreshSupabaseData } = useGlobalState();
  const [url, setUrl] = useState<string>("");
  const [anonKey, setAnonKey] = useState<string>("");
  const [status, setStatus] = useState<SupabaseHealthResult | null>(null);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [copiedSchema, setCopiedSchema] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      const creds = getSupabaseCredentials();
      setUrl(creds.url);
      setAnonKey(creds.key);
      if (creds.isConfigured) {
        checkStatus();
      }
    }
  }, [isOpen]);

  const checkStatus = async () => {
    setIsTesting(true);
    const res = await testSupabaseConnection();
    setStatus(res);
    setIsTesting(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !anonKey.trim()) return;

    saveSupabaseCredentials(url, anonKey);
    setIsTesting(true);
    const res = await testSupabaseConnection();
    setStatus(res);
    setIsTesting(false);
    if (res.connected) {
      await refreshSupabaseData();
    }
    setSyncNotice(res.connected ? "Connected to Supabase! Live patient data refreshed." : res.error || "Connection error");
  };

  const handleSyncInitialData = async () => {
    setIsSyncing(true);
    const res = await seedSupabaseWithInitialData();
    if (res.success) {
      await refreshSupabaseData();
    }
    setIsSyncing(false);
    setSyncNotice(res.message);
  };

  const handleClear = () => {
    clearSupabaseCredentials();
    setUrl("");
    setAnonKey("");
    setStatus(null);
    setSyncNotice("Supabase credentials cleared. Using local memory database.");
  };

  const handleCopySchemaPath = () => {
    navigator.clipboard.writeText(`-- Run the full schema located at supabase/schema.sql in your Supabase SQL Editor`);
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-xl w-full border border-[#D5E5DC] shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E6EBE8]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E6F4EA] text-[#0A6640] flex items-center justify-center font-bold">
              <Database className="w-5 h-5 text-[#0A6640]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-[#142B21]">Supabase PostgreSQL Database</h3>
                <Badge
                  variant="brand"
                  className={
                    status?.connected
                      ? "bg-[#E6F4EA] text-[#0A6640] border-[#A8D5B5]"
                      : "bg-[#FFF8E6] text-[#8C5D00] border-[#FFE08A]"
                  }
                >
                  {status?.connected ? `Live (${status.latencyMs}ms)` : "Configuration"}
                </Badge>
              </div>
              <p className="text-xs text-[#5C7367]">
                Live cloud PostgreSQL database for Rishith S Gowda & ABDM records
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#5C7367] hover:text-[#142B21] p-1.5 rounded-xl hover:bg-[#F2F7F4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Notice */}
        {syncNotice && (
          <div className="p-3 bg-[#E6F4EA] border border-[#A8D5B5] text-[#0A6640] rounded-2xl text-xs font-semibold flex items-center justify-between">
            <span>{syncNotice}</span>
            <button onClick={() => setSyncNotice(null)} className="text-[#0A6640] hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Connection Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#142B21] flex items-center justify-between">
              <span>Supabase Project URL</span>
              <span className="text-[10px] text-[#5C7367]">e.g. https://your-id.supabase.co</span>
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://xyzcompany.supabase.co"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#D5E5DC] bg-[#FAFDFB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A6640] text-[#142B21] font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#142B21] flex items-center justify-between">
              <span>Supabase Anon / Public API Key</span>
              <span className="text-[10px] text-[#5C7367]">From Project Settings → API</span>
            </label>
            <input
              type="password"
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#D5E5DC] bg-[#FAFDFB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A6640] text-[#142B21] font-mono"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              type="submit"
              disabled={isTesting}
              className="bg-[#0A6640] hover:bg-[#085233] text-white text-xs font-bold h-9 px-4 rounded-xl shadow-xs"
            >
              {isTesting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 mr-1.5" />
                  Save & Connect
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={isTesting || !url || !anonKey}
              onClick={checkStatus}
              className="text-xs h-9 px-3 rounded-xl border-[#D5E5DC] text-[#142B21]"
            >
              <Zap className="w-3.5 h-3.5 mr-1 text-[#0A6640]" />
              Test Ping
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={handleClear}
              className="text-xs h-9 px-3 text-[#5C7367] hover:text-rose-600 ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              Disconnect
            </Button>
          </div>
        </form>

        {/* Database Migration & Seeding Actions */}
        <div className="pt-3 border-t border-[#E6EBE8] space-y-3">
          <div className="text-xs font-bold text-[#142B21] uppercase tracking-wider flex items-center justify-between">
            <span>Database Setup & Live Data Sync:</span>
            <span className="text-[10px] text-[#0A6640] font-semibold">PostgreSQL</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FAFDFB] border border-[#E6EBE8] space-y-2.5">
            <div className="text-xs text-[#4A6357] leading-relaxed">
              1. Open your Supabase dashboard at <a href="https://app.supabase.com" target="_blank" rel="noreferrer" className="text-[#0A6640] font-bold underline inline-flex items-center">app.supabase.com <ExternalLink className="w-3 h-3 ml-0.5" /></a>.
              <br />
              2. Go to <strong>SQL Editor</strong> and execute the script in <code className="bg-[#E6F4EA] text-[#0A6640] px-1.5 py-0.5 rounded font-mono text-[11px]">supabase/schema.sql</code>.
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopySchemaPath}
                className="text-xs h-8 rounded-xl border-[#D5E5DC] text-[#142B21]"
              >
                {copiedSchema ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                <span>{copiedSchema ? "Path Copied" : "Copy SQL Schema Path"}</span>
              </Button>

              <Button
                size="sm"
                disabled={isSyncing || !status?.connected}
                onClick={handleSyncInitialData}
                className="bg-[#E6F4EA] hover:bg-[#D4EDDA] border border-[#A8D5B5] text-[#0A6640] text-xs font-bold h-8 rounded-xl"
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 mr-1 text-[#0A6640]" />
                    Sync Rishith S Gowda Data to Supabase
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        <div className="text-[11px] text-[#5C7367] text-center pt-1">
          Patient ABHA: <strong>91-5366-3824-6028</strong> · All data syncs with cryptographic ABDM consent tokens.
        </div>
      </div>
    </div>
  );
};
