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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Navbar: React.FC = () => {
  const {
    role,
    setRole,
    viewMode,
    setViewMode,
    notifications,
    dismissNotification,
  } = useGlobalState();
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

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
          {/* Logo & Brand Identity */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/30">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  JAN <span className="text-emerald-600">HEALTH</span>
                </span>
                <Badge
                  variant="brand"
                  className="hidden sm:inline-flex text-[10px] uppercase font-semibold px-2 py-0.5"
                >
                  ABDM Aligned
                </Badge>
              </div>
              <p className="text-[11px] text-slate-600 font-medium hidden sm:block">
                Unified Health Interface & Telemedicine Portal
              </p>
            </div>
          </div>

          {/* Role Switcher Tabs */}
          <div className="flex items-center bg-emerald-50/70 p-1 rounded-xl border border-emerald-200/60 shadow-inner">
            {roles.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setRole(r.id)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                    active
                      ? "bg-white text-emerald-800 shadow-sm border border-emerald-200"
                      : "text-slate-600 hover:text-emerald-800 hover:bg-emerald-100/50"
                  }`}
                >
                  <span className={active ? "text-emerald-600" : "text-slate-600"}>
                    {r.icon}
                  </span>
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Action Tools: Flutter Preview Mode & Notifications */}
          <div className="flex items-center space-x-2">
            {/* View Mode Toggle: Responsive Web vs Flutter APK View */}
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setViewMode(viewMode === "responsive" ? "flutter-mobile" : "responsive")
              }
              className="text-xs h-8 px-2.5 flex items-center space-x-1.5 border-emerald-200 text-emerald-700 bg-emerald-50/40 hover:bg-emerald-100/60"
              title="Toggle Flutter Mobile Simulation Frame"
            >
              {viewMode === "flutter-mobile" ? (
                <>
                  <Monitor className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Web Layout</span>
                </>
              ) : (
                <>
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Flutter APK Frame</span>
                </>
              )}
            </Button>

            {/* Notification Bell */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="relative h-8 w-8 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-emerald-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center animate-pulse">
                    {notifications.length}
                  </span>
                )}
              </Button>

              {/* Notifications Dropdown Modal */}
              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-emerald-100 rounded-xl shadow-xl z-50 p-3 animate-in fade-in slide-in-from-top-2">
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
                      notifications.map((n) => (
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
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
