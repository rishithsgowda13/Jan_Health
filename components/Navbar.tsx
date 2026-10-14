"use client";

import React, { useState } from "react";
import { useGlobalState, UserRole } from "@/GlobalStateContext";
import {
  HeartPulse,
  Stethoscope,
  Building2,
  User,
  Smartphone,
  Monitor,
  Bell,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  X,
  ExternalLink,
  LogOut,
  Database,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SupabaseConfigModal } from "@/components/supabase/SupabaseConfigModal";

export const Navbar: React.FC = () => {
  const {
    role,
    setRole,
    viewMode,
    setViewMode,
    notifications,
    dismissNotification,
    currentUser,
    logout,
    isSupabaseLive,
  } = useGlobalState();
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showSupabaseModal, setShowSupabaseModal] = useState(false);

  const roles: { id: UserRole; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: "patient",
      label: "Patient",
      icon: <User className="w-4 h-4" />,
      desc: "ABHA PHR & Vitals",
    },
    {
      id: "doctor",
      label: "Doctor",
      icon: <Stethoscope className="w-4 h-4" />,
      desc: "OPD Queue & EHR",
    },
    {
      id: "hospital",
      label: "Hospital",
      icon: <Building2 className="w-4 h-4" />,
      desc: "Beds, eKYC & Triage",
    },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-[0_2px_12px_rgba(16,185,129,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand Identity matching PDF */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#0A6640] flex items-center justify-center text-white font-bold text-lg shadow-sm">
              J
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-base font-bold tracking-tight text-[#142B21]">
                  JAN HEALTH
                </span>
                <Badge
                  variant="brand"
                  className="hidden sm:inline-flex text-[9px] uppercase font-bold px-1.5 py-0.5 bg-[#E6F4EA] text-[#0A6640] border-[#A8D5B5]"
                >
                  ABDM Aligned
                </Badge>
              </div>
            </div>
          </div>

          {/* Right Action: Only Notification Bell */}
          <div className="flex items-center space-x-2">
            {/* Notification Bell */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="relative h-9 w-9 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-600 rounded-full ring-2 ring-white animate-pulse" />
                )}
              </Button>

              {/* Notifications Dropdown Modal */}
              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-emerald-100 rounded-2xl shadow-xl z-50 p-3 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between pb-2 border-b border-emerald-100">
                    <div className="flex items-center space-x-1.5">
                      <Bell className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs font-bold text-slate-800">
                        System & Health Alerts
                      </span>
                    </div>
                    <button
                      onClick={() => setShowNotifDropdown(false)}
                      className="text-slate-500 hover:text-slate-600 text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="divide-y divide-emerald-50 max-h-64 overflow-y-auto mt-1">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-600 text-center py-4">
                        No unread notifications
                      </p>
                    ) : (
                      notifications.map((n: any) => (
                        <div key={n.id} className="py-2.5 flex items-start space-x-2.5">
                          <div className="mt-0.5">
                            {n.type === "alert" ? (
                              <AlertTriangle className="w-4 h-4 text-rose-500" />
                            ) : n.type === "success" ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <ShieldCheck className="w-4 h-4 text-teal-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-800 leading-tight">
                              {n.title}
                            </p>
                            <p className="text-[11px] text-slate-600 mt-0.5">
                              {n.message}
                            </p>
                            <span className="text-[9px] text-slate-500">{n.time}</span>
                          </div>
                          <button
                            onClick={() => dismissNotification(n.id)}
                            className="text-slate-500 hover:text-slate-600 text-xs p-1"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-2 mt-2 border-t border-emerald-50 flex items-center justify-between text-xs text-slate-500">
                    <button
                      onClick={() => {
                        setShowNotifDropdown(false);
                        setShowSupabaseModal(true);
                      }}
                      className="hover:text-emerald-700 font-medium flex items-center gap-1"
                    >
                      <Database className="w-3 h-3 text-[#0A6640]" />
                      Supabase Cloud DB
                    </button>
                    <button
                      onClick={logout}
                      className="text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1"
                    >
                      <LogOut className="w-3 h-3" />
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Supabase Config & Status Modal */}
      <SupabaseConfigModal
        isOpen={showSupabaseModal}
        onClose={() => setShowSupabaseModal(false)}
      />
    </header>
  );
};
