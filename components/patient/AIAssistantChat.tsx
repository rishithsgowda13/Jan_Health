"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  Sparkles,
  Send,
  ExternalLink,
  ShieldAlert,
  HelpCircle,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Bot,
  User,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const AIAssistantChat: React.FC = () => {
  const { chatMessages, sendChatMessage, patient } = useGlobalState();
  const [inputText, setInputText] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendChatMessage(inputText);
    setInputText("");
  };

  const quickPrompts = [
    "Why is my potassium flagged at 5.7 mmol/L?",
    "What questions should I ask Dr. Sterling about creatinine?",
    "Compare my cholesterol over the last 3 years.",
    "Explain the difference between BUN and Creatinine.",
  ];

  return (
    <div className="space-y-4">
      {/* Header Info Banner */}
      <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-slate-900 text-sm">JAN Clinical Health AI Assistant</h3>
              <Badge variant="brand" className="text-[10px]">
                Record Grounded
              </Badge>
            </div>
            <p className="text-slate-600 mt-0.5">
              Evidence-linked explanations synthesized with your verified ABHA medical records ({patient.name})
            </p>
          </div>
        </div>

        <div className="text-[11px] text-emerald-800 bg-white px-3 py-1.5 rounded-lg border border-emerald-200/60 shadow-xs shrink-0">
          🔒 Encrypted & Private
        </div>
      </div>

      {/* Main Chat Interface */}
      <Card className="border-emerald-100 bg-white shadow-xs">
        <CardContent className="p-4 sm:p-5 flex flex-col h-[520px]">
          {/* Scrollable Message History */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {chatMessages.map((msg) => {
              const isAi = msg.sender === "ai";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-2.5 ${isAi ? "" : "flex-row-reverse space-x-reverse"}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 shadow-xs ${
                      isAi ? "bg-emerald-600 text-white" : "bg-slate-800 text-white"
                    }`}
                  >
                    {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div className={`max-w-[85%] sm:max-w-[75%] space-y-2`}>
                    <div
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                        isAi
                          ? "bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-sm"
                          : "bg-emerald-600 text-white rounded-tr-sm"
                      }`}
                    >
                      <p>{msg.text}</p>

                      {/* Evidence Citations (Section E) */}
                      {isAi && msg.evidenceLinks && msg.evidenceLinks.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200/60 text-[11px]">
                          <span className="font-bold text-emerald-800 flex items-center gap-1 mb-1">
                            <BookOpen className="w-3 h-3 text-emerald-600" />
                            Trusted Medical Evidence Links:
                          </span>
                          <div className="space-y-1">
                            {msg.evidenceLinks.map((link, i) => (
                              <a
                                key={i}
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-700 hover:text-emerald-900 hover:underline flex items-center gap-1 truncate"
                              >
                                <span>{link.title}</span>
                                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Clinical Disclaimer Tag (Section H) */}
                      {isAi && msg.isClinicalDisclaimer && (
                        <div className="mt-2 text-[10px] text-slate-400 italic flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3 text-amber-500 shrink-0" />
                          <span>
                            Informational only. Not a medical diagnosis or treatment directive.
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Suggested Follow-Up Prompts */}
                    {isAi && msg.suggestedFollowUps && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.suggestedFollowUps.map((prompt, idx) => (
                          <button
                            key={idx}
                            onClick={() => sendChatMessage(prompt)}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/70 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors text-left"
                          >
                            + {prompt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Starter Chips */}
          <div className="pt-3 pb-2 border-t border-emerald-50 flex items-center gap-1.5 overflow-x-auto text-[11px]">
            <span className="text-slate-400 font-semibold shrink-0">Quick ask:</span>
            {quickPrompts.map((q, idx) => (
              <button
                key={idx}
                onClick={() => sendChatMessage(q)}
                className="whitespace-nowrap px-2.5 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-600 border border-slate-200 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Input Field */}
          <form onSubmit={handleSend} className="pt-2 flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about your lab tests, biomarkers, medications, or doctor questions..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-slate-50/50 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!inputText.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 px-4"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
