/**
 * Jan Health - Text-to-Speech (TTS) & Speech-to-Text (STT) Service
 * Web Speech API implementation with multi-language Indian dialect support:
 * - English (en-IN)
 * - Hindi (hi-IN)
 * - Kannada (kn-IN)
 * - Tamil (ta-IN)
 * - Telugu (te-IN)
 * - Bengali (bn-IN)
 */

export interface SupportedLanguage {
  code: string;       // e.g. "en-IN"
  key: string;        // e.g. "en"
  name: string;       // e.g. "English"
  nativeName: string; // e.g. "English"
  flag: string;       // emoji flag or symbol
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: "en-IN", key: "en", name: "English (India)", nativeName: "English", flag: "🇮🇳" },
  { code: "hi-IN", key: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
  { code: "kn-IN", key: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", flag: "🇮🇳" },
  { code: "ta-IN", key: "ta", name: "Tamil", nativeName: "தமிழ்", flag: "🇮🇳" },
  { code: "te-IN", key: "te", name: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳" },
  { code: "bn-IN", key: "bn", name: "Bengali", nativeName: "বাংলা", flag: "🇮🇳" },
];

let activeUtterance: SpeechSynthesisUtterance | null = null;

/**
 * Clean text for audio narration (strips markdown formatting, links, bullets)
 */
export function cleanTextForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "")           // code blocks
    .replace(/`([^`]+)`/g, "$1")               // inline code
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")   // markdown links
    .replace(/[*_~#>-]/g, " ")                 // markdown formatting
    .replace(/\|\s*[^|\r\n]+\s*/g, " ")        // table cells
    .replace(/\s+/g, " ")                      // normalize whitespace
    .trim();
}

/**
 * Checks if browser supports Speech Synthesis
 */
export function isTtsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * Checks if browser supports Speech Recognition (STT)
 */
export function isSttSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
}

/**
 * Speaks text in the specified language code
 */
export function speakText(
  text: string,
  langCode: string = "en-IN",
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (err: any) => void
): boolean {
  if (!isTtsSupported()) {
    onError?.("Speech synthesis is not supported in this browser.");
    return false;
  }

  // Cancel any currently playing speech
  stopSpeaking();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return false;

  try {
    const utterance = new SpeechSynthesisUtterance(cleaned);
    activeUtterance = utterance;

    utterance.lang = langCode;
    utterance.rate = 0.95; // slightly slower for clinical clarity
    utterance.pitch = 1.0;

    // Pick a voice that matches the language if available
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = langCode.split("-")[0];
    const matchingVoice = voices.find(
      (v) => v.lang.toLowerCase() === langCode.toLowerCase() || v.lang.toLowerCase().startsWith(langPrefix)
    );
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => {
      onStart?.();
    };

    utterance.onend = () => {
      activeUtterance = null;
      onEnd?.();
    };

    utterance.onerror = (e) => {
      activeUtterance = null;
      // "interrupted" or "canceled" are normal when user stops or switches
      if (e.error !== "interrupted" && e.error !== "canceled") {
        onError?.(e);
      } else {
        onEnd?.();
      }
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    onError?.(err);
    return false;
  }
}

/**
 * Stops any active speech synthesis
 */
export function stopSpeaking(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
    activeUtterance = null;
  } catch {
    // ignore
  }
}

/**
 * Returns whether speech synthesis is actively speaking
 */
export function isCurrentlySpeaking(): boolean {
  if (!isTtsSupported()) return false;
  return window.speechSynthesis.speaking;
}

/**
 * Voice Input (Speech-to-Text) listener using webkitSpeechRecognition
 */
export function startVoiceRecognition(
  langCode: string = "en-IN",
  onResult: (transcript: string) => void,
  onError?: (err: string) => void,
  onEnd?: () => void
): { stop: () => void } | null {
  if (!isSttSupported()) {
    onError?.("Voice recognition is not supported in this browser. Please use Chrome or Edge.");
    return null;
  }

  try {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = langCode;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript.trim()) {
        onResult(transcript.trim());
      }
    };

    recognition.onerror = (event: any) => {
      onError?.(event.error || "Speech recognition error.");
    };

    recognition.onend = () => {
      onEnd?.();
    };

    recognition.start();

    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch (err: any) {
    onError?.(err?.message || "Failed to start voice recognition.");
    return null;
  }
}
