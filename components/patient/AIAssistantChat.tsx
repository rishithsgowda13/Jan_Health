"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useGlobalState } from "@/GlobalStateContext";
import {
  Sparkles,
  Send,
  ExternalLink,
  ShieldAlert,
  BookOpen,
  CheckCircle2,
  Bot,
  User,
  Volume2,
  Globe,
  Languages,
  Square,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// ── Language Config ─────────────────────────────────────────────────────────
const SUPPORTED_LANGUAGES = [
  { code: "en-IN", label: "English",    flag: "🇮🇳", voiceLang: "en-IN" },
  { code: "hi-IN", label: "हिन्दी",    flag: "🇮🇳", voiceLang: "hi-IN" },
  { code: "kn-IN", label: "ಕನ್ನಡ",     flag: "🇮🇳", voiceLang: "kn-IN" },
  { code: "ta-IN", label: "தமிழ்",     flag: "🇮🇳", voiceLang: "ta-IN" },
  { code: "te-IN", label: "తెలుగు",    flag: "🇮🇳", voiceLang: "te-IN" },
  { code: "mr-IN", label: "मराठी",     flag: "🇮🇳", voiceLang: "mr-IN" },
  { code: "bn-IN", label: "বাংলা",     flag: "🇧🇩", voiceLang: "bn-IN" },
  { code: "gu-IN", label: "ગુજરાતી",  flag: "🇮🇳", voiceLang: "gu-IN" },
] as const;

type LangCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];

const QUICK_PROMPTS: Record<LangCode, string[]> = {
  "en-IN": [
    "Why is my potassium flagged at 5.7 mmol/L?",
    "What questions should I ask Dr. Sterling about creatinine?",
    "Compare my cholesterol over the last 3 years.",
    "Explain the difference between BUN and Creatinine.",
  ],
  "hi-IN": [
    "मेरा पोटेशियम 5.7 क्यों फ्लैग है?",
    "क्रिएटिनिन के बारे में डॉक्टर से क्या पूछूं?",
    "पिछले 3 सालों में मेरा कोलेस्ट्रॉल कैसा रहा?",
    "BUN और Creatinine में क्या अंतर है?",
  ],
  "kn-IN": [
    "ನನ್ನ ಪೊಟ್ಯಾಸಿಯಮ್ 5.7 ಏಕೆ ಫ್ಲ್ಯಾಗ್ ಆಗಿದೆ?",
    "ಡಾಕ್ಟರ್‌ಗೆ ಏನು ಕೇಳಬೇಕು?",
    "ಕಳೆದ 3 ವರ್ಷಗಳ ಕೊಲೆಸ್ಟ್ರಾಲ್ ಹೇಗಿದೆ?",
    "BUN ಮತ್ತು Creatinine ವ್ಯತ್ಯಾಸ ಏನು?",
  ],
  "ta-IN": [
    "என் பொட்டாசியம் 5.7 ஏன் குறியிடப்பட்டது?",
    "மருத்துவரிடம் என்ன கேட்க வேண்டும்?",
    "கடந்த 3 ஆண்டுகளில் கொழுப்பு நிலை?",
    "BUN மற்றும் Creatinine வித்தியாசம் என்ன?",
  ],
  "te-IN": [
    "నా పొటాషియం 5.7 ఎందుకు ఫ్లాగ్ అయింది?",
    "డాక్టర్‌ని ఏమి అడగాలి?",
    "గత 3 సంవత్సరాల కొలెస్ట్రాల్?",
    "BUN మరియు Creatinine తేడా ఏమిటి?",
  ],
  "mr-IN": [
    "माझे पोटॅशियम 5.7 का चिन्हांकित आहे?",
    "डॉक्टरांना काय विचारायचे?",
    "गेल्या 3 वर्षांत कोलेस्ट्रॉल कसे होते?",
    "BUN आणि Creatinine मधील फरक काय?",
  ],
  "bn-IN": [
    "আমার পটাসিয়াম 5.7 কেন ফ্ল্যাগ করা হয়েছে?",
    "ডাক্তারকে কী জিজ্ঞেস করব?",
    "গত ৩ বছরে কোলেস্টেরল কেমন?",
    "BUN ও Creatinine-এর পার্থক্য কী?",
  ],
  "gu-IN": [
    "મારું પોટેશિયમ 5.7 ​​શા માટે ફ્લેગ છે?",
    "ડૉક્ટરને શું પૂછવું?",
    "છેલ્લા 3 વર્ષોમાં કોલેસ્ટ્રોલ કેટલો?",
    "BUN અને Creatinine વચ્ચે શો ફર્ક?",
  ],
};

// ── Component ─────────────────────────────────────────────────────────────────
export const AIAssistantChat: React.FC = () => {
  const { chatMessages, sendChatMessage, patient } = useGlobalState();
  const [inputText, setInputText] = useState("");
  const [selectedLang, setSelectedLang] = useState<LangCode>("en-IN");
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const langConfig = SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang)!;

  // Auto-scroll
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  // Cleanup TTS on unmount
  useEffect(() => () => { if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); }, []);

  const speak = useCallback((text: string, id: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (speakingId === id) { setSpeakingId(null); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langConfig.voiceLang;
    utterance.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) => v.lang.startsWith(langConfig.voiceLang.slice(0, 2)));
    if (match) utterance.voice = match;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  }, [langConfig.voiceLang, speakingId]);

  const stopSpeaking = () => {
    if (typeof window !== "undefined") window.speechSynthesis.cancel();
    setSpeakingId(null);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const prefix = selectedLang !== "en-IN" ? `[Respond in ${langConfig.label}] ` : "";
    sendChatMessage(prefix + inputText);
    setInputText("");
  };

  const handleQuickPrompt = (q: string) => {
    const prefix = selectedLang !== "en-IN" ? `[Respond in ${langConfig.label}] ` : "";
    sendChatMessage(prefix + q);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-slate-900 text-sm">JAN Clinical Health AI Assistant</h3>
              <Badge className="text-[10px] bg-[#0A6640] text-white font-bold border-none">NotebookLM Grounded</Badge>
            </div>
            <p className="text-slate-600 mt-0.5">
              Evidence-linked explanations for <span className="font-semibold">{patient.name}</span>
              {" · "}{langConfig.flag} {langConfig.label}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Language Picker */}
          <div className="relative">
            <button
              onClick={() => setShowLangPicker((v) => !v)}
              className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 bg-white px-3 py-1.5 rounded-lg border border-emerald-200 hover:bg-emerald-50 transition-colors shadow-xs"
            >
              <Languages className="w-3.5 h-3.5" />
              {langConfig.flag} {langConfig.label}
            </button>
            {showLangPicker && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowLangPicker(false)} />
                <div className="absolute right-0 top-9 z-50 bg-white border border-emerald-100 rounded-2xl shadow-xl p-2 min-w-[160px] space-y-0.5">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => { setSelectedLang(lang.code); setShowLangPicker(false); }}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${selectedLang === lang.code ? "bg-emerald-600 text-white" : "text-slate-700 hover:bg-emerald-50"}`}
                    >
                      <span className="text-base">{lang.flag}</span>
                      {lang.label}
                      {selectedLang === lang.code && <CheckCircle2 className="w-3.5 h-3.5 ml-auto" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="text-[11px] text-emerald-800 bg-white px-3 py-1.5 rounded-lg border border-emerald-200/60 shadow-xs shrink-0">
            🔒 Encrypted & Private
          </div>
        </div>
      </div>

      {/* Chat Card */}
      <Card className="border-emerald-100 bg-white shadow-xs">
        <CardContent className="p-4 sm:p-5 flex flex-col h-[540px]">
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {chatMessages.map((msg) => {
              const isAi = msg.sender === "ai";
              const isSpeaking = speakingId === msg.id;
              return (
                <div key={msg.id} className={`flex items-start space-x-2.5 ${isAi ? "" : "flex-row-reverse space-x-reverse"}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 shadow-xs ${isAi ? "bg-emerald-600 text-white" : "bg-slate-800 text-white"}`}>
                    {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div className="max-w-[85%] sm:max-w-[75%] space-y-1.5">
                    <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${isAi ? "bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-sm" : "bg-emerald-600 text-white rounded-tr-sm"}`}>
                      <p>{msg.text}</p>
                      {isAi && msg.evidenceLinks && msg.evidenceLinks.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200/60 text-[11px]">
                          <span className="font-bold text-emerald-800 flex items-center gap-1 mb-1">
                            <BookOpen className="w-3 h-3 text-emerald-600" /> Trusted Medical Evidence:
                          </span>
                          <div className="space-y-1">
                            {msg.evidenceLinks.map((link, i) => (
                              <a key={i} href={link.url} target="_blank" rel="noreferrer" className="text-emerald-700 hover:underline flex items-center gap-1 truncate">
                                {link.title} <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                      {isAi && msg.isClinicalDisclaimer && (
                        <div className="mt-2 text-[10px] text-slate-400 italic flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3 text-amber-500 shrink-0" />
                          <span>Informational only. Not a medical diagnosis or treatment directive.</span>
                        </div>
                      )}
                    </div>

                    {/* TTS Button */}
                    {isAi && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => isSpeaking ? stopSpeaking() : speak(msg.text, msg.id)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold transition-colors border ${isSpeaking ? "bg-emerald-100 text-emerald-700 border-emerald-300" : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700"}`}
                          title={isSpeaking ? "Stop" : "Read aloud"}
                        >
                          {isSpeaking
                            ? <><Square className="w-2.5 h-2.5 fill-current" /> Stop</>
                            : <><Volume2 className="w-2.5 h-2.5" /> {langConfig.flag} Listen</>
                          }
                        </button>
                        {isSpeaking && (
                          <span className="flex gap-0.5 items-end h-4">
                            {[1,2,3].map((i) => (
                              <span key={i} className="w-0.5 bg-emerald-500 rounded-full animate-bounce" style={{ height: `${8 + i * 3}px`, animationDelay: `${i * 0.12}s` }} />
                            ))}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Follow-ups */}
                    {isAi && msg.suggestedFollowUps && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.suggestedFollowUps.map((prompt, idx) => (
                          <button key={idx} onClick={() => handleQuickPrompt(prompt)} className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/70 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors text-left">
                            + {prompt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Chips */}
          <div className="pt-3 pb-2 border-t border-emerald-50 flex items-center gap-1.5 overflow-x-auto text-[11px]">
            <span className="text-slate-400 font-semibold shrink-0 flex items-center gap-1">
              <Globe className="w-3 h-3" /> Quick ask:
            </span>
            {QUICK_PROMPTS[selectedLang].map((q, idx) => (
              <button key={idx} onClick={() => handleQuickPrompt(q)} className="whitespace-nowrap px-2.5 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-600 border border-slate-200 transition-colors">
                {q}
              </button>
            ))}
          </div>

          {selectedLang !== "en-IN" && (
            <div className="pb-1 text-[11px] text-emerald-700 flex items-center gap-1.5">
              <Languages className="w-3 h-3" />
              AI responds in <strong>{langConfig.label}</strong> · TTS reads aloud in {langConfig.label}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSend} className="pt-2 flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={selectedLang === "en-IN" ? "Ask about your lab tests, biomarkers, medications, or doctor questions..." : `Type your question in ${langConfig.label}…`}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-slate-50/50 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
            <Button type="submit" size="sm" disabled={!inputText.trim()} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 px-4">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
