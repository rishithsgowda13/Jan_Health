"use client";

import React from "react";
import { useGlobalState } from "@/GlobalStateContext";
import { EmeraldAppShell } from "@/components/layout/EmeraldAppShell";
import { AuthPage } from "@/components/auth/AuthPage";

export default function Home() {
  const { isAuthenticated } = useGlobalState();

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return <EmeraldAppShell />;
}

