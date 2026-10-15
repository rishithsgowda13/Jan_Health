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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F7FAF8] antialiased text-[#142B21] selection:bg-[#E6F4EA] selection:text-[#0A6640] font-['Plus_Jakarta_Sans',sans-serif]">
        <GlobalStateProvider>
          {children}
        </GlobalStateProvider>
      </body>
    </html>
  );
}
