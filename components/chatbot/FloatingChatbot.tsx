"use client";

import React, { useState, useRef, useEffect } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  Sparkles,
  MessageSquare,
  X,
  Send,
  Bot,
  User,
  RotateCcw,
  ShieldCheck,
  ChevronDown,
  Paperclip,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  sources?: string[];
  suggestedFollowUps?: string[];
  warning?: string;
}

export const FloatingChatbot: React.FC = () => {
  const { role, patient } = useGlobalState();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial greeting message tailored to current role
  const getInitialMessages = (): ChatMessage[] => {
    if (role === "doctor") {
      return [
        {
          id: "m-init-doc",
          sender: "ai",
          text: "Hello Dr. Rao. I am your Clinical Decision Support companion. I can help verify extracted OCR data, summarize longitudinal trends for P. Sharma, or draft consultation notes.",
          timestamp: "Just now",
          sources: ["EHR Intake Scope", "LOINC Registry"],
          suggestedFollowUps: [
            "Summarize P. Sharma lipid trend",
            "Why is A. Khan flagged critical?",
            "Draft SOAP plan for dyslipidemia",
          ],
        },
      ];
    } else if (role === "hospital") {
      return [
        {
          id: "m-init-admin",
          sender: "ai",
          text: "Platform Operations AI online. How can I assist with OCR pipeline ingestion, model registry evaluation, or audit compliance?",
          timestamp: "Just now",
          sources: ["Model Registry v2.0", "ABDM Audit Stream"],
          suggestedFollowUps: [
            "Check OCR pipeline error rates",
            "Review pending doctor credentials",
            "Extraction drift benchmark status",
          ],
        },
      ];
    } else {
      return [
        {
          id: "m-init-pat",
          sender: "ai",
          text: "Hello Priya! I'm your JAN Health AI assistant. I can explain your verified lab tests, clarify what your LDL 138 mg/dL and Triglycerides >400 mean, and help you prepare questions for Dr. Rao.",
          timestamp: "Just now",
          sources: ["Lipid_scan.jpg (Verified 09 Sep)", "LOINC 13457-7"],
          suggestedFollowUps: [
            "Why is my LDL high?",
            "Explain Triglycerides > 400",
            "What should I ask Dr. Rao?",
            "Is fasting required for lipid test?",
          ],
        },
      ];
    }
  };

  const [messages, setMessages] = useState<ChatMessage[]>(getInitialMessages());

  // Reset or update greeting when role changes
  useEffect(() => {
    setMessages(getInitialMessages());
  }, [role]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isTyping]);

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate grounded clinical AI response
    setTimeout(() => {
      let aiResponseText = "";
      let sources: string[] = [];
      let followUps: string[] = [];

      const lower = text.toLowerCase();

      if (lower.includes("ldl") || lower.includes("cholesterol")) {
        aiResponseText =
          "Your verified lipid report shows LDL Cholesterol at 138 mg/dL (up from 121 mg/dL in March). Lab target range is below 100 mg/dL. While elevated, a single value is not a diagnosis. Factors such as diet, hydration, and fasting state can influence this result. Dr. Rao will evaluate this in context with your cardiovascular risk profile.";
        sources = ["Lipid_scan p1", "LOINC 13457-7 (LDL Chol)"];
        followUps = ["Is fasting required for re-test?", "What questions for Dr. Rao?", "Show historical trend"];
      } else if (lower.includes("triglyceride") || lower.includes("tg")) {
        aiResponseText =
          "Triglycerides are reported as > 400 mg/dL (standard target is < 150 mg/dL). High triglycerides are often correlated with dietary sugars, refined carbohydrates, and non-fasting draws. It is recommended to verify whether this sample was drawn after an 8–12 hour fast.";
        sources = ["Lipid_scan.jpg", "LOINC 2571-8"];
        followUps = ["Can diet lower triglycerides?", "Repeat fasting lipid panel"];
      } else if (lower.includes("fasting")) {
        aiResponseText =
          "Yes. Full lipid panels, particularly triglycerides and calculated LDL, are most accurate after an 8–12 hour fast (water only). Discuss with Dr. Rao whether to repeat your lipid profile in a strictly fasting state.";
        sources = ["ICMR Clinical Biochemistry Guidelines 2024"];
        followUps = ["Add to appointment prep checklist", "Share this question with Dr. Rao"];
      } else if (lower.includes("dr. rao") || lower.includes("appointment") || lower.includes("question")) {
        aiResponseText =
          "Here are 3 prioritized questions for your consult with Dr. Rao on 20 Oct:\n1. 'Should we repeat the lipid panel after a strict 12-hour fast to verify the >400 triglycerides?'\n2. 'Does my LDL increase from 121 to 138 warrant lifestyle intervention or medication?'\n3. 'Would an ApoB or Lp(a) test provide clearer cardiovascular risk stratification?'";
        sources = ["Appointment Prep Summary", "Cardiology Intake Protocol"];
        followUps = ["Export questions to PDF", "Check Dr. Rao sharing status"];
      } else if (role === "doctor") {
        aiResponseText =
          `Clinical Synthesis for Dr. Rao: Patient Priya Sharma demonstrates progressive dyslipidemia with LDL increase from 121 to 138 mg/dL over 6 months and TG >400 mg/dL. OCR confidence verified for 3/4 parameters with 1 unresolved HDL snippet requiring confirmation. Preliminary recommendation: order fasting repeat lipid profile and liver function panel before considering statin therapy.`;
        sources = ["EHR Longitudinal Repository", "AI Draft Consult Note"];
        followUps = ["Insert into SOAP Consultation Note", "Verify unresolved HDL snippet"];
      } else if (role === "hospital") {
        aiResponseText =
          `Telemetry status: OCR v[1.4] pipeline is running in Production with 99.8% uptime. 1 job currently flagged for password encryption. Model v[2.0] staging candidate demonstrates 94.6% extraction accuracy on the locked test set. Zero drift detected in the last 24 hours.`;
        sources = ["Pipeline Telemetry", "Model Quality Benchmark"];
        followUps = ["Approve v2.0 to Production", "Inspect password-protected failure"];
      } else {
        aiResponseText =
          `I reviewed your records regarding "${text}". Based on your verified health profile, all extracted metrics are stored securely under your ABHA consent. You can discuss this further during your consultation or review the trends section.`;
        sources = ["Verified Patient Profile", "ABDM Health Records"];
        followUps = ["Explain my latest lab results", "View LDL trend curve"];
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        sources,
        suggestedFollowUps: followUps,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 700);
  };

  const resetChat = () => {
    setMessages(getInitialMessages());
  };

  return (
    <>
      {/* =========================================================================
          FLOATING CHATBOT WINDOW (POPUP)
      ========================================================================= */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="JAN HEALTH AI Companion Chat"
          className="fixed bottom-24 right-5 sm:right-6 z-50 w-[380px] max-w-[calc(100vw-2.5rem)] h-[560px] max-h-[calc(100vh-8rem)] bg-white rounded-3xl shadow-[0_20px_50px_rgba(10,102,64,0.18)] border border-[#D9E5DE] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200"
        >
          {/* Header */}
          <div className="bg-[#0A6640] text-white p-4 flex items-center justify-between shrink-0 shadow-xs">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center font-bold text-white text-base border border-white/20">
                J
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm tracking-tight">JAN AI Companion</span>
                  <Badge className="bg-[#E6F4EA] text-[#0A6640] text-[9px] px-1.5 py-0 font-bold border-none">
                    Live
                  </Badge>
                </div>
                <div className="text-[10px] text-emerald-100 flex items-center space-x-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  <span>ABDM Record Grounded · {role.toUpperCase()} Scope</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-1 text-white/80">
              <button
                onClick={resetChat}
                title="Restart conversation"
                className="p-1.5 rounded-lg hover:bg-white/15 hover:text-white transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close chatbot"
                className="p-1.5 rounded-lg hover:bg-white/15 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Context pill banner */}
          <div className="bg-[#F2F7F4] border-b border-[#E6EBE8] px-4 py-1.5 flex items-center justify-between text-[11px] text-[#4A6357]">
            <div className="flex items-center space-x-1.5 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0A6640] shrink-0" />
              <span className="truncate">
                Grounded on: <strong className="text-[#142B21]">Lipid_scan (09 Sep)</strong>
              </span>
            </div>
            <span className="text-[10px] bg-white px-2 py-0.5 rounded-full border border-[#D9E5DE] font-medium text-[#0A6640] shrink-0">
              256-bit AES
            </span>
          </div>

          {/* Scrollable Message History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs bg-[#FBFDFC]">
            {messages.map((msg) => {
              const isAi = msg.sender === "ai";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-2 ${
                    isAi ? "" : "flex-row-reverse space-x-reverse"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                      isAi
                        ? "bg-[#0A6640] text-white shadow-xs"
                        : "bg-[#142B21] text-white"
                    }`}
                  >
                    {isAi ? <Sparkles className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`max-w-[82%] space-y-1.5 rounded-2xl p-3 leading-relaxed ${
                      isAi
                        ? "bg-white text-[#142B21] border border-[#E6EBE8] shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
                        : "bg-[#0A6640] text-white font-medium shadow-xs"
                    }`}
                  >
                    <p className="whitespace-pre-line text-xs">{msg.text}</p>

                    {/* Sources / Citations */}
                    {isAi && msg.sources && msg.sources.length > 0 && (
                      <div className="pt-1 mt-1 border-t border-[#F2F7F4] flex flex-wrap gap-1">
                        <span className="text-[10px] text-[#738C7E] font-medium mr-1">Sources:</span>
                        {msg.sources.map((src, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center text-[10px] bg-[#F2F7F4] text-[#0A6640] font-semibold px-1.5 py-0.5 rounded-md border border-[#D9E5DE]"
                          >
                            {src}
                          </span>
                        ))}
                      </div>
                    )}

                    <div
                      className={`text-[9px] ${
                        isAi ? "text-[#738C7E]" : "text-emerald-100"
                      } text-right`}
                    >
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-start space-x-2">
                <div className="w-7 h-7 rounded-lg bg-[#0A6640] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                </div>
                <div className="bg-white border border-[#E6EBE8] p-3 rounded-2xl shadow-xs flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0A6640] animate-bounce" />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#0A6640] animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#0A6640] animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                  <span className="text-[11px] text-[#5C7367] ml-1">Analyzing records...</span>
                </div>
              </div>
            )}

            {/* Suggested Follow-Up Prompts */}
            {!isTyping &&
              messages[messages.length - 1]?.suggestedFollowUps && (
                <div className="pt-2 space-y-1.5">
                  <span className="text-[10px] font-bold text-[#738C7E] uppercase tracking-wider block">
                    Suggested Questions
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {messages[messages.length - 1].suggestedFollowUps?.map((prompt, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendMessage(prompt)}
                        className="text-left text-[11px] font-medium bg-white hover:bg-[#EEF6F1] text-[#0A6640] px-2.5 py-1 rounded-xl border border-[#D9E5DE] hover:border-[#A8D5B5] transition-colors shadow-2xs"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white border-t border-[#E6EBE8] space-y-2 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  role === "doctor"
                    ? "Ask about patient EHR, SOAP note..."
                    : role === "hospital"
                    ? "Query OCR telemetry, audit log..."
                    : "Ask about your reports, LDL, questions..."
                }
                className="flex-1 bg-[#F7FAF8] hover:bg-[#F2F7F4] focus:bg-white text-xs text-[#142B21] px-3.5 py-2.5 rounded-xl border border-[#D9E5DE] focus:border-[#0A6640] focus:ring-1 focus:ring-[#0A6640] outline-hidden placeholder:text-[#738C7E] transition-all"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="w-9 h-9 rounded-xl bg-[#0A6640] hover:bg-[#085233] disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow-xs transition-colors"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <p className="text-[9.5px] text-[#738C7E] text-center leading-tight">
              AI companion supports clinical judgment and health literacy. Not an independent medical diagnosis.
            </p>
          </div>
        </div>
      )}

      {/* =========================================================================
          FLOATING CIRCULAR BUTTON (BOTTOM RIGHT)
      ========================================================================= */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close AI chat" : "Open JAN HEALTH AI chat"}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-[0_10px_25px_rgba(10,102,64,0.35)] transition-all duration-300 transform hover:scale-110 active:scale-95 group relative ${
            isOpen ? "bg-[#142B21] hover:bg-black rotate-90" : "bg-[#0A6640] hover:bg-[#085233]"
          }`}
        >
          {/* Active Ping Indicator Ring when closed */}
          {!isOpen && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-[#0A6640] border-2 border-white items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
              </span>
            </span>
          )}

          {/* Button Icon */}
          {isOpen ? (
            <X className="w-6 h-6 transition-transform" />
          ) : (
            <Sparkles className="w-6 h-6 transition-transform group-hover:rotate-12" />
          )}

          {/* Hover Tooltip */}
          {!isOpen && (
            <span className="absolute right-16 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl bg-[#142B21] text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-md">
              JAN Health AI Chat
            </span>
          )}
        </button>
      </div>
    </>
  );
};
