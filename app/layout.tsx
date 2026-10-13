import type { Metadata } from "next";
import "./globals.css";
import { GlobalStateProvider } from "@/GlobalStateContext";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "JAN HEALTH - Unified Digital Health Interface (ABDM)",
  description:
    "Integrated multi-role healthcare portal for Patients, Doctors, and Hospitals with ABDM architecture, digital EHR, vitals tracking, and Flutter APK readiness.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#fbfdfc] antialiased text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
        <GlobalStateProvider>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="bg-white border-t border-emerald-100/80 py-6 text-center text-xs text-slate-500">
              <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-800">JAN HEALTH</span>
                  <span>· Designed for Flutter APK Web Embedding & ABDM Standards</span>
                </div>
                <div className="text-[11px] text-slate-600">
                  White & Emerald Green Theme · High-Reliability Healthcare UI
                </div>
              </div>
            </footer>
          </div>
        </GlobalStateProvider>
      </body>
    </html>
  );
}
