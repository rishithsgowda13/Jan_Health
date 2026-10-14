import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import { GlobalStateProvider } from "@/GlobalStateContext";

export const metadata: Metadata = {
  title: "JAN HEALTH - Unified Digital Health Interface",
  description:
    "Unified multi-role healthcare portal matching the JAN HEALTH Emerald design system.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F7FAF8] antialiased text-[#142B21] selection:bg-[#E6F4EA] selection:text-[#0A6640]">
        <GlobalStateProvider>
          {children}
        </GlobalStateProvider>
      </body>
    </html>
  );
}
