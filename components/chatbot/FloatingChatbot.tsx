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
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Globe,
  Radio,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
  speakText,
  stopSpeaking,
  isCurrentlySpeaking,
  startVoiceRecognition,
  isSttSupported,
  isTtsSupported,
} from "@/lib/textToSpeech";
import {
  LOCALIZED_CONTENT,
  getLocalizedClinicalResponse,
} from "@/lib/aiLanguageService";
import {
  queryPatientNotebookLm,
  getPatientIndexedSources,
} from "@/lib/notebookLmMedicalEngine";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  sources?: string[];
  suggestedFollowUps?: string[];
  warning?: string;
  langKey?: string;
}

export const FloatingChatbot: React.FC = () => {
  const { role, patient } = useGlobalState();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Multi-Language State
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>(
    SUPPORTED_LANGUAGES[0] // English default
  );
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);

  // Text-To-Speech (TTS) State
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  // Speech-To-Text (STT) State
  const [isListening, setIsListening] = useState(false);
  const voiceRecognitionRef = useRef<{ stop: () => void } | null>(null);

  // Current localized content strings
  const localized = LOCALIZED_CONTENT[selectedLanguage.key] || LOCALIZED_CONTENT.en;

  // Initial greeting message tailored to current role & language
  const getInitialMessages = (langKey: string = selectedLanguage.key): ChatMessage[] => {
    const loc = LOCALIZED_CONTENT[langKey] || LOCALIZED_CONTENT.en;

    if (role === "doctor") {
      return [
        {
          id: "m-init-doc",
          sender: "ai",
          text: loc.initialGreetingDoctor,
          timestamp: "Just now",
          sources: ["EHR Intake Scope", "LOINC Registry"],
          suggestedFollowUps: [
            "Summarize Rishith S Gowda potassium trend",
            "Why is serum creatinine elevated at 1.6 mg/dL?",
            "Draft SOAP plan for Telmisartan ARB monitoring",
          ],
          langKey,
        },
      ];
    } else {
      return [
        {
          id: "m-init-pat",
          sender: "ai",
          text: loc.initialGreetingPatient,
          timestamp: "Just now",
          sources: ["Verified Health Record", "CMP Dec 2024", "LOINC 2823-3"],
          suggestedFollowUps: loc.sampleQuestions,
          langKey,
        },
      ];
    }
  };

  const [messages, setMessages] = useState<ChatMessage[]>(getInitialMessages());

  // Reset or update greeting when role or language changes
  useEffect(() => {
    setMessages(getInitialMessages(selectedLanguage.key));
    stopSpeaking();
    setSpeakingMessageId(null);
  }, [role, selectedLanguage.key]);

  // Clean up speech when chatbot closes or unmounts
  useEffect(() => {
    if (!isOpen) {
      stopSpeaking();
      setSpeakingMessageId(null);
      if (isListening && voiceRecognitionRef.current) {
        voiceRecognitionRef.current.stop();
        setIsListening(false);
      }
    }
  }, [isOpen, isListening]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isTyping]);

  // Handle Text-To-Speech Play / Stop
  const handleToggleSpeech = (msgId: string, text: string) => {
    if (speakingMessageId === msgId) {
      stopSpeaking();
      setSpeakingMessageId(null);
    } else {
      stopSpeaking();
      const started = speakText(
        text,
        selectedLanguage.code,
        () => setSpeakingMessageId(msgId),
        () => setSpeakingMessageId(null),
        () => setSpeakingMessageId(null)
      );
      if (!started) {
        setSpeakingMessageId(null);
      }
    }
  };

  // Handle Voice Input (Speech-to-Text)
  const handleToggleVoiceInput = () => {
    if (isListening) {
      voiceRecognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    const recognition = startVoiceRecognition(
      selectedLanguage.code,
      (transcript) => {
        setInput(transcript);
        setIsListening(false);
      },
      () => {
        setIsListening(false);
      },
      () => {
        setIsListening(false);
      }
    );

    voiceRecognitionRef.current = recognition;
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      langKey: selectedLanguage.key,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Stop listening if user sent
    if (isListening) {
      voiceRecognitionRef.current?.stop();
      setIsListening(false);
    }

    setTimeout(() => {
      // Evaluate strictly against NotebookLM patient documents
      const notebookRes = queryPatientNotebookLm(
        text,
        patient,
        selectedLanguage.key
      );

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: notebookRes.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        sources: notebookRes.citedSources.map((s) => `[Source ${s.index}] ${s.title}`),
        suggestedFollowUps: notebookRes.followUps,
        warning: !notebookRes.isGroundedInRecords ? "Out of patient records" : undefined,
        langKey: selectedLanguage.key,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 450);
  };

  const resetChat = () => {
    stopSpeaking();
    setSpeakingMessageId(null);
    setMessages(getInitialMessages(selectedLanguage.key));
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
          className="fixed bottom-24 right-5 sm:right-6 z-50 w-[400px] max-w-[calc(100vw-2rem)] h-[580px] max-h-[calc(100vh-7rem)] bg-white rounded-3xl shadow-[0_20px_50px_rgba(10,102,64,0.18)] border border-[#D9E5DE] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200"
        >
          {/* Header */}
          <div className="bg-[#0A6640] text-white p-3.5 flex items-center justify-between shrink-0 shadow-xs">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center font-bold text-white text-base border border-white/20">
                J
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-bold text-sm tracking-tight">
                    {localized.aiCompanionTitle}
                  </span>
                  <Badge className="bg-[#E6F4EA] text-[#0A6640] text-[9px] px-1.5 py-0 font-bold border-none">
                    TTS Active
                  </Badge>
                </div>
                <div className="text-[10px] text-emerald-100 flex items-center space-x-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  <span>{selectedLanguage.flag} {selectedLanguage.nativeName} ({selectedLanguage.name})</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-1 text-white/80">
              {/* Language Selector Dropdown Button */}
              <div className="relative">
                <button
                  onClick={() => setShowLanguagePicker(!showLanguagePicker)}
                  title="Switch Language"
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-bold">{selectedLanguage.key.toUpperCase()}</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {/* Dropdown Menu */}
                {showLanguagePicker && (
                  <div className="absolute right-0 mt-1 w-44 bg-white text-[#142B21] rounded-2xl shadow-xl border border-[#D9E5DE] py-1.5 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-3 py-1 text-[10px] font-bold text-[#5C7367] uppercase tracking-wider border-b border-[#F2F7F4]">
                      Choose Language
                    </div>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.key}
                        onClick={() => {
                          setSelectedLanguage(lang);
                          setShowLanguagePicker(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-[#F2F7F4] transition-colors ${
                          selectedLanguage.key === lang.key
                            ? "bg-[#E6F4EA] text-[#0A6640] font-bold"
                            : "text-[#2B3F35]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{lang.flag}</span>
                          <span>{lang.nativeName}</span>
                        </span>
                        <span className="text-[10px] text-[#738C7E]">{lang.name.split(" ")[0]}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={resetChat}
                title="Restart conversation"
                className="p-1.5 rounded-lg hover:bg-white/15 hover:text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="p-1.5 rounded-lg hover:bg-white/15 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Privacy & Scope Ribbon */}
          <div className="bg-[#E6F4EA] px-3.5 py-1.5 border-b border-[#A8D5B5]/60 flex items-center justify-between text-[10px] text-[#0A6640] font-semibold shrink-0">
            <span className="flex items-center space-x-1.5 truncate">
              <Sparkles className="w-3 h-3 text-[#0A6640] shrink-0" />
              <span>NotebookLM Mode · Strictly Grounded in Rishith S Gowda's Records</span>
            </span>
            <span className="text-[10px] bg-white text-[#0A6640] px-1.5 py-0.2 rounded font-mono font-bold shrink-0 border border-[#A8D5B5]">
              {selectedLanguage.code}
            </span>
          </div>

          {/* Scrollable Message History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs bg-[#FBFDFC]">
            {messages.map((msg) => {
              const isAi = msg.sender === "ai";
              const isSpeakingThis = speakingMessageId === msg.id;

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
                    className={`max-w-[85%] space-y-1.5 rounded-2xl p-3 leading-relaxed ${
                      isAi
                        ? isSpeakingThis
                          ? "bg-[#F0FDF4] text-[#142B21] border-2 border-[#0A6640] shadow-md ring-2 ring-[#0A6640]/20"
                          : "bg-white text-[#142B21] border border-[#E6EBE8] shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
                        : "bg-[#0A6640] text-white font-medium shadow-xs"
                    }`}
                  >
                    <p className="whitespace-pre-line text-xs">{msg.text}</p>

                    {/* Sources / Citations */}
                    {isAi && msg.sources && msg.sources.length > 0 && (
                      <div className="pt-1 mt-1 border-t border-[#F2F7F4] flex flex-wrap gap-1">
                        <span className="text-[10px] text-[#738C7E] font-medium mr-1">
                          {localized.sourcesLabel}:
                        </span>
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

                    {/* Action Bar: Text-To-Speech Button + Timestamp */}
                    <div className="flex items-center justify-between pt-1 text-[10px]">
                      {isAi ? (
                        <button
                          onClick={() => handleToggleSpeech(msg.id, msg.text)}
                          title={isSpeakingThis ? "Stop speaking" : "Listen in " + selectedLanguage.name}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all ${
                            isSpeakingThis
                              ? "bg-[#0A6640] text-white shadow-xs animate-pulse"
                              : "bg-[#F2F7F4] text-[#0A6640] hover:bg-[#E6F4EA]"
                          }`}
                        >
                          {isSpeakingThis ? (
                            <>
                              <VolumeX className="w-3 h-3" />
                              <span>{localized.speakingLabel}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3" />
                              <span>{localized.listenLabel}</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span />
                      )}

                      <span className={isAi ? "text-[#738C7E]" : "text-emerald-100"}>
                        {msg.timestamp}
                      </span>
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
                  <span className="text-[11px] text-[#5C7367] ml-1">{localized.analyzingText}</span>
                </div>
              </div>
            )}

            {/* Suggested Follow-Up Prompts */}
            {!isTyping &&
              messages[messages.length - 1]?.suggestedFollowUps && (
                <div className="pt-2 space-y-1.5">
                  <span className="text-[10px] font-bold text-[#738C7E] uppercase tracking-wider block">
                    {localized.suggestedQuestionsTitle}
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

          {/* Voice Input Active Banner */}
          {isListening && (
            <div className="bg-rose-50 border-t border-rose-200 px-3.5 py-2 flex items-center justify-between text-xs text-rose-800 animate-pulse">
              <span className="flex items-center gap-1.5 font-bold">
                <Radio className="w-3.5 h-3.5 text-rose-600 animate-spin" />
                <span>{localized.listeningLabel} ({selectedLanguage.nativeName})...</span>
              </span>
              <button
                onClick={handleToggleVoiceInput}
                className="text-xs font-bold text-rose-700 hover:underline"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Input Footer */}
          <div className="p-3 bg-white border-t border-[#E6EBE8] space-y-2 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center space-x-1.5"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={localized.inputPlaceholder}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#D9E5DE] bg-[#F7FAF8] placeholder-[#738C7E] text-[#142B21] focus:outline-none focus:ring-1 focus:ring-[#0A6640] focus:border-[#0A6640] focus:bg-white transition-colors"
                />
              </div>

              {/* Voice Input (STT) Button */}
              {isSttSupported() && (
                <button
                  type="button"
                  onClick={handleToggleVoiceInput}
                  title={isListening ? "Stop voice input" : localized.voiceInputLabel}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isListening
                      ? "bg-rose-600 text-white border-rose-600 animate-pulse"
                      : "bg-[#F2F7F4] text-[#0A6640] border-[#D9E5DE] hover:bg-[#E6F4EA]"
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}

              {/* Send Button */}
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                title="Send query"
                className={`p-2.5 rounded-xl flex items-center justify-center transition-all ${
                  input.trim() && !isTyping
                    ? "bg-[#0A6640] text-white hover:bg-[#085233] shadow-xs cursor-pointer"
                    : "bg-[#F2F7F4] text-[#889B91] cursor-not-allowed border border-[#D9E5DE]"
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[10px] text-[#738C7E] px-1">
              <span className="truncate">{localized.disclaimerText}</span>
              <span className="font-semibold text-[#0A6640] shrink-0 ml-1">
                {selectedLanguage.flag} {selectedLanguage.key.toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          FLOATING TRIGGER BUTTON (CORNER BUTTON)
      ========================================================================= */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close AI Companion" : "Open Jan Health AI Companion"}
          className={`flex items-center space-x-2.5 px-4 py-3 rounded-full shadow-[0_10px_25px_rgba(10,102,64,0.3)] transition-all transform hover:scale-105 active:scale-95 ${
            isOpen
              ? "bg-[#142B21] text-white border-2 border-white/20"
              : "bg-[#0A6640] text-white border-2 border-[#A8D5B5]/60 hover:bg-[#085233]"
          }`}
        >
          <div className="relative">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#0A6640]" />
          </div>
          <span className="font-bold text-xs tracking-tight">
            {isOpen ? "Close AI" : "Jan AI Companion"}
          </span>
          <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-white/20 font-bold">
            {selectedLanguage.flag} {selectedLanguage.key.toUpperCase()}
          </span>
        </button>
      </div>
    </>
  );
};
