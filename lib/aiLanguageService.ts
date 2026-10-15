/**
 * Jan Health - Multi-Language AI Localization Service
 * Provides clinical translations, localized greetings, and language-specific prompts
 * for English, Hindi, Kannada, Tamil, Telugu, and Bengali.
 */

import { SUPPORTED_LANGUAGES, SupportedLanguage } from "./textToSpeech";

export interface LocalizedPhrases {
  aiCompanionTitle: string;
  subtitle: string;
  inputPlaceholder: string;
  analyzingText: string;
  suggestedQuestionsTitle: string;
  sourcesLabel: string;
  listenLabel: string;
  speakingLabel: string;
  voiceInputLabel: string;
  listeningLabel: string;
  initialGreetingPatient: string;
  initialGreetingDoctor: string;
  disclaimerText: string;
  sampleQuestions: string[];
}

export const LOCALIZED_CONTENT: Record<string, LocalizedPhrases> = {
  en: {
    aiCompanionTitle: "JAN AI Health Companion",
    subtitle: "ABDM Verified · Live Clinical Support",
    inputPlaceholder: "Ask about your report, potassium, creatinine, or next test...",
    analyzingText: "Analyzing medical telemetry...",
    suggestedQuestionsTitle: "Suggested Questions",
    sourcesLabel: "Sources",
    listenLabel: "Listen",
    speakingLabel: "Speaking...",
    voiceInputLabel: "Voice Input",
    listeningLabel: "Listening... speak now",
    initialGreetingPatient:
      "Hello Rishith! I am your Jan Health AI Companion. I have analyzed your verified medical records, CMP lab report, and vitals. How can I explain your potassium, creatinine, or health trajectory today?",
    initialGreetingDoctor:
      "Hello Doctor. Clinical Decision Support Agent online. Ready to synthesize longitudinal patient history, cross-reference drug allergies, and summarize test trajectories.",
    disclaimerText:
      "Record-grounded AI explanation. For clinical guidance, please consult with your attending doctor.",
    sampleQuestions: [
      "Why is my potassium flagged at 5.7 mmol/L?",
      "What questions should I ask Dr. Sterling about creatinine?",
      "Explain my predicted test trajectory.",
      "Are my active prescriptions safe?",
    ],
  },
  hi: {
    aiCompanionTitle: "जन स्वास्थ्य AI आरोग्य सहायक",
    subtitle: "ABDM सत्यापित · लाइव क्लिनिकल सहायता",
    inputPlaceholder: "अपनी रिपोर्ट, पोटेशियम, क्रिएटिनिन या अगली जांच के बारे में पूछें...",
    analyzingText: "चिकित्सा डेटा का विश्लेषण हो रहा है...",
    suggestedQuestionsTitle: "सुझाए गए प्रश्न",
    sourcesLabel: "स्रोत",
    listenLabel: "सुनें (Audio)",
    speakingLabel: "बोल रहा है...",
    voiceInputLabel: "बोलकर पूछें",
    listeningLabel: "सुन रहा हूँ... अब बोलिए",
    initialGreetingPatient:
      "नमस्ते रिशित! मैं आपका जन स्वास्थ्य AI साथी हूँ। मैंने आपकी सत्यापित मेडिकल रिपोर्ट और लैब परिणामों का विश्लेषण किया है। आज मैं आपके पोटेशियम (5.7 mmol/L), क्रिएटिनिन या स्वास्थ्य के रुझान को समझने में आपकी क्या मदद कर सकता हूँ?",
    initialGreetingDoctor:
      "नमस्ते डॉक्टर साहब। जन स्वास्थ्य क्लिनिकल निर्णय सहायक ऑनलाइन है। मरीज के मेडिकल इतिहास, दवाओं और एलर्जी की जांच के लिए तैयार हूँ।",
    disclaimerText:
      "सत्यापित मेडिकल रिकॉर्ड पर आधारित AI व्याख्या। किसी भी उपचार के लिए कृपया अपने डॉक्टर से परामर्श लें।",
    sampleQuestions: [
      "मेरा पोटेशियम 5.7 mmol/L पर क्यों है?",
      "डॉ. स्टर्लिंग से क्रिएटिनिन के बारे में क्या पूछें?",
      "मेरी अगली जांच का अनुमान क्या है?",
      "क्या मेरी दवाएं सुरक्षित हैं?",
    ],
  },
  kn: {
    aiCompanionTitle: "ಜನ ಹೆಲ್ತ್ AI ಆರೋಗ್ಯ ಸಹಾಯಕ",
    subtitle: "ABDM ದೃಢೀಕೃತ · ಲೈವ್ ಕ್ಲಿನಿಕಲ್ ಬೆಂಬಲ",
    inputPlaceholder: "ನಿಮ್ಮ ವರದಿ, ಪೊಟ್ಯಾಸಿಯಮ್, ಕ್ರಿಯೇಟಿನೈನ್ ಬಗ್ಗೆ ಕೇಳಿ...",
    analyzingText: "ವೈದ್ಯಕೀಯ ವರದಿಯನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    suggestedQuestionsTitle: "ಸೂಚಿಸಲಾದ ಪ್ರಶ್ನೆಗಳು",
    sourcesLabel: "ಮೂಲಗಳು",
    listenLabel: "ಕೇಳಿ (Audio)",
    speakingLabel: "ಮಾತನಾಡುತ್ತಿದೆ...",
    voiceInputLabel: "ಧ್ವನಿ ಮೂಲಕ ಕೇಳಿ",
    listeningLabel: "ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ... ಮಾತನಾಡಿ",
    initialGreetingPatient:
      "ನಮಸ್ಕಾರ ರಿಷಿತ್! ನಾನು ನಿಮ್ಮ ಜನ ಹೆಲ್ತ್ AI ಸಹಾಯಕ. ನಿಮ್ಮ ಪರಿಶೀಲಿಸಿದ ವೈದ್ಯಕೀಯ ವರದಿ ಮತ್ತು ಲ್ಯಾಬ್ ಫಲಿತಾಂಶಗಳನ್ನು ನಾನು ವಿಶ್ಲೇಷಿಸಿದ್ದೇನೆ. ನಿಮ್ಮ ಪೊಟ್ಯಾಸಿಯಮ್ (5.7 mmol/L), ಕ್ರಿಯೇಟಿನೈನ್ ಅಥವಾ ಆರೋಗ್ಯದ ಮುನ್ನೋಟವನ್ನು ತಿಳಿಯಲು ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
    initialGreetingDoctor:
      "ನಮಸ್ಕಾರ ಡಾಕ್ಟರ್. ಕ್ಲಿನಿಕಲ್ ನಿರ್ಧಾರ ಬೆಂಬಲ AI ಸಿದ್ಧವಾಗಿದೆ. ರೋಗಿಯ ಇತಿಹಾಸ ಮತ್ತು ಅಲರ್ಜಿಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಸಿದ್ಧ.",
    disclaimerText:
      "ದೃಢೀಕೃತ ದಾಖಲೆಗಳ ಆಧಾರಿತ AI ವಿವರಣೆ. ಯಾವುದೇ ಚಿಕಿತ್ಸೆಗಾಗಿ ದಯವಿಟ್ಟು ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    sampleQuestions: [
      "ನನ್ನ ಪೊಟ್ಯಾಸಿಯಮ್ 5.7 mmol/L ಏಕೆ ಹೆಚ್ಚಾಗಿದೆ?",
      "ಕ್ರಿಯೇಟಿನೈನ್ ಬಗ್ಗೆ ಡಾಕ್ಟರ್ ಬಳಿ ಏನು ಕೇಳಬೇಕು?",
      "ನನ್ನ ಮುಂದಿನ ಪರೀಕ್ಷೆಯ ಮುನ್ಸೂಚನೆ ಏನು?",
      "ನನ್ನ ಔಷಧಗಳು ಸುರಕ್ಷಿತವೇ?",
    ],
  },
  ta: {
    aiCompanionTitle: "ஜன் ஹெல்த் AI மருத்துவ உதவியாளர்",
    subtitle: "ABDM சரிபார்க்கப்பட்டது · நேரலை ஆதரவு",
    inputPlaceholder: "உங்கள் அறிக்கை, பொட்டாசியம், கிரியேட்டினின் பற்றி கேளுங்கள்...",
    analyzingText: "மருத்துவ அறிக்கையை பகுப்பாய்வு செய்கிறது...",
    suggestedQuestionsTitle: "பரிந்துரைக்கப்பட்ட கேள்விகள்",
    sourcesLabel: "ஆதாரங்கள்",
    listenLabel: "கேளுங்கள் (Audio)",
    speakingLabel: "பேசுகிறது...",
    voiceInputLabel: "குரல் மூலம் பேசுங்கள்",
    listeningLabel: "கேட்கிறது... இப்போது பேசுங்கள்",
    initialGreetingPatient:
      "வணக்கம் ரிஷித்! நான் உங்கள் ஜன் ஹெல்த் AI உதவியாளர். உங்கள் சரிபார்க்கப்பட்ட மருத்துவ அறிக்கைகள் மற்றும் ஆய்வக முடிவுகளை நான் மதிப்பாய்வு செய்துள்ளேன். உங்கள் பொட்டாசியம் அல்லது உடல்நலப் போக்கு பற்றி என்ன கேட்க விரும்புகிறீர்கள்?",
    initialGreetingDoctor:
      "வணக்கம் மருத்துவரே. மருத்துவ முடிவு ஆதரவு AI தயார் நிலையில் உள்ளது.",
    disclaimerText:
      "சரிபார்க்கப்பட்ட மருத்துவ பதிவுகளின் அடிப்படையிலான AI விளக்கம். மருத்துவ ஆலோசனைக்கு உங்கள் மருத்துவரை அணுகவும்.",
    sampleQuestions: [
      "என் பொட்டாசியம் 5.7 mmol/L இருப்பது ஏன்?",
      "மருத்துவரிடம் கிரியேட்டினின் பற்றி என்ன கேட்க வேண்டும்?",
      "எனது அடுத்த சோதனை கணிப்பு என்ன?",
      "என் மருந்துகள் பாதுகாப்பானவையா?",
    ],
  },
  te: {
    aiCompanionTitle: "జన్ హెల్త్ AI ఆరోగ్య సహాయకుడు",
    subtitle: "ABDM ధృవీకరించబడింది · లైవ్ క్లినికల్ మద్దతు",
    inputPlaceholder: "మీ నివేదిక, పొటాషియం, క్రియాటినిన్ గురించి అడగండి...",
    analyzingText: "వైద్య నివేదికను విశ్లేషిస్తోంది...",
    suggestedQuestionsTitle: "సూచించబడిన ప్రశ్నలు",
    sourcesLabel: "మూలాలు",
    listenLabel: "వినండి (Audio)",
    speakingLabel: "మాట్లాడుతోంది...",
    voiceInputLabel: "వాయిస్ ద్వారా అడగండి",
    listeningLabel: "వింటోంది... ఇప్పుడు మాట్లాడండి",
    initialGreetingPatient:
      "నమస్కారం రిషిత్! నేను మీ జన్ హెల్త్ AI సహచరుడిని. మీ ధృవీకరించబడిన వైద్య నివేదికలను నేను విశ్లేషించాను. మీ పొటాషియం (5.7 mmol/L), క్రియాటినిన్ లేదా ఆరోగ్యం గురించి ఏమి తెలుసుకోవాలనుకుంటున్నారు?",
    initialGreetingDoctor:
      "నమస్కారం డాక్టర్ గారు. క్లినికల్ డిసిషన్ సపోర్ట్ ఏజెంట్ సిద్ధంగా ఉంది.",
    disclaimerText:
      "ధృవీకరించబడిన వైద్య రికార్డుల ఆధారిత AI వివరణ. చికిత్స కోసం మీ వైద్యుడిని సంప్రదించండి.",
    sampleQuestions: [
      "నా పొటాషియం 5.7 mmol/L ఎందుకు పెరిగింది?",
      "డాక్టర్ తో క్రియాటినిన్ గురించి ఏమి మాట్లాడాలి?",
      "నా తదుపరి పరీక్ష ఫలితాల అంచనా ఏమిటి?",
      "నా మందులు సురక్షితమేనా?",
    ],
  },
  bn: {
    aiCompanionTitle: "জন হেলথ AI স্বাস্থ্য সহায়ক",
    subtitle: "ABDM যাচাইকৃত · লাইভ ক্লিনিকাল সহায়তা",
    inputPlaceholder: "আপনার রিপোর্ট, পটাসিয়াম বা ক্রিয়েটিনিন সম্পর্কে জিজ্ঞাসা করুন...",
    analyzingText: "চিকিৎসা রিপোর্ট বিশ্লেষণ করা হচ্ছে...",
    suggestedQuestionsTitle: "প্রস্তাবিত প্রশ্নাবলী",
    sourcesLabel: "উৎস",
    listenLabel: "শুনুন (Audio)",
    speakingLabel: "বলছে...",
    voiceInputLabel: "ভয়েস ইনপুট",
    listeningLabel: "শুনছি... এখন বলুন",
    initialGreetingPatient:
      "নমস্কার রিশিত! আমি আপনার জন হেলথ AI সঙ্গী। আমি আপনার যাচাইকৃত মেডিকেল রেকর্ড এবং ল্যাব রিপোর্ট বিশ্লেষণ করেছি। আপনার পটাসিয়াম (5.7 mmol/L) বা স্বাস্থ্য সম্পর্কে কীভাবে সাহায্য করতে পারি?",
    initialGreetingDoctor:
      "নমস্কার ডাক্তারবাবু। ক্লিনিকাল ডিসিশন সাপোর্ট এআই প্রস্তুত।",
    disclaimerText:
      "যাচাইকৃত মেডিকেল রেকর্ডের উপর ভিত্তি করে এআই ব্যাখ্যা। চিকিৎসার জন্য ডাক্তারের পরামর্শ নিন।",
    sampleQuestions: [
      "আমার পটাসিয়াম 5.7 mmol/L কেন দেখাচ্ছে?",
      "ক্রিয়েটিনিন নিয়ে ডাক্তারের সাথে কী আলোচনা করব?",
      "আমার পরবর্তী পরীক্ষার পূর্বাভাস কী?",
      "আমার ওষুধগুলো কি নিরাপদ?",
    ],
  },
};

/**
 * Returns localized clinical reply based on language and query
 */
export function getLocalizedClinicalResponse(
  query: string,
  langKey: string = "en",
  patientName: string = "Rishith"
): { text: string; sources: string[]; followUps: string[] } {
  const q = query.toLowerCase();

  if (langKey === "hi") {
    if (q.includes("potassium") || q.includes("पोटेशियम") || q.includes("5.7")) {
      return {
        text: "आपकी रक्त जांच में सीरम पोटेशियम 5.7 mmol/L पाया गया है (सामान्य सीमा: 3.4 - 5.1 mmol/L)। यह हल्की वृद्धि है। आपकी टेल्मिसार्टन 40mg दवा गुर्दे द्वारा पोटेशियम निष्कासन को कम कर सकती है। कृपया बिना डॉक्टर की सलाह के पोटेशियम युक्त नमक का उपयोग न करें और 10-14 दिनों में दोबारा जांच कराएं।",
        sources: ["CMP लैब रिपोर्ट (दिसंबर 2024)", "ICMR क्लिनिकल गाइडलाइन्स"],
        followUps: ["पोटेशियम युक्त खाद्य पदार्थ कौन से हैं?", "क्या मुझे पानी अधिक पीना चाहिए?"],
      };
    } else if (q.includes("creatinine") || q.includes("क्रिएटिनिन") || q.includes("1.6")) {
      return {
        text: "आपका सीरम क्रिएटिनिन 1.60 mg/dL है (सामान्य सीमा: 0.50 - 1.20 mg/dL)। यह 2020 के 0.95 mg/dL से बढ़ा है। यह निर्जलीकरण (कम पानी पीना) या टेल्मिसार्टन के कारण हो सकता है। रोजाना 2.5 लीटर पानी पीने की सलाह दी जाती है।",
        sources: ["रक्त बायोकेमिस्ट्री पैनल", "किडनी फंक्शन टेस्ट"],
        followUps: ["eGFR क्या है?", "डॉक्टर से क्या पूछें?"],
      };
    } else {
      return {
        text: `आपके सत्यापित रिकॉर्ड के अनुसार, आपका रक्तचाप (116/66 mmHg), हृदय गति (72 bpm) और ऑक्सीजन SpO2 (98%) पूरी तरह सामान्य और नियंत्रित हैं। केवल पोटेशियम (5.7) और क्रिएटिनिन (1.6) पर डॉक्टर से चर्चा की आवश्यकता है।`,
        sources: ["जन स्वास्थ्य सत्यापित मेडिकल रिकॉर्ड"],
        followUps: ["मेरी अगली जांच का अनुमान", "मेरी एलर्जी की सूची"],
      };
    }
  }

  if (langKey === "kn") {
    if (q.includes("potassium") || q.includes("ಪೊಟ್ಯಾಸಿಯಮ್") || q.includes("5.7")) {
      return {
        text: "ನಿಮ್ಮ ರಕ್ತ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಸೀರಮ್ ಪೊಟ್ಯಾಸಿಯಮ್ 5.7 mmol/L ಆಗಿದೆ (ಸಾಮಾನ್ಯ ಮಿತಿ: 3.4 - 5.1 mmol/L). ಇದು ಸ್ವಲ್ಪ ಹೆಚ್ಚಾಗಿದೆ. ನೀವು ತೆಗೆದುಕೊಳ್ಳುತ್ತಿರುವ ಟೆಲ್ಮಿಸಾರ್ಟನ್ 40mg ಔಷಧಿಯು ಮೂತ್ರಪಿಂಡದಿಂದ ಪೊಟ್ಯಾಸಿಯಮ್ ಹೊರಹಾಕುವಿಕೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಬಹುದು. 10-14 ದಿನಗಳಲ್ಲಿ ಮರುಪರೀಕ್ಷೆ ಮಾಡಿಸಿಕೊಳ್ಳಿ.",
        sources: ["CMP ಲ್ಯಾಬ್ ವರದಿ (ಡಿಸೆಂಬರ್ 2024)", "ICMR ಗೈಡ್‌ಲೈನ್ಸ್"],
        followUps: ["ಹೆಚ್ಚು ಪೊಟ್ಯಾಸಿಯಮ್ ಇರುವ ಆಹಾರಗಳು ಯಾವುವು?", "ನಾನು ಎಷ್ಟು ನೀರು ಕುಡಿಯಬೇಕು?"],
      };
    } else {
      return {
        text: `ನಿಮ್ಮ ದಾಖಲೆಗಳ ಪ್ರಕಾರ, ರಕ್ತದೊತ್ತಡ (116/66 mmHg), ಹೃದಯ ಬಡಿತ (72 bpm) ಮತ್ತು ಆಮ್ಲಜನಕ SpO2 (98%) ಸಂಪೂರ್ಣವಾಗಿ ನಿಯಂತ್ರಣದಲ್ಲಿದೆ. ಕೇವಲ ಪೊಟ್ಯಾಸಿಯಮ್ ಮತ್ತು ಕ್ರಿಯೇಟಿನೈನ್ ಕುರಿತು ಡಾ. ಸ್ಟರ್ಲಿಂಗ್ ಅವರೊಂದಿಗೆ ಸಮಾಲೋಚಿಸಿ.`,
        sources: ["ಪರಿಶೀಲಿಸಿದ ಜನ ಹೆಲ್ತ್ ದಾಖಲೆಗಳು"],
        followUps: ["ಮುಂದಿನ ಪರೀಕ್ಷೆಯ ಮುನ್ಸೂಚನೆ", "ಔಷಧಗಳ ವಿವರ"],
      };
    }
  }

  // Default English responses
  if (q.includes("potassium") || q.includes("5.7")) {
    return {
      text: "Your serum potassium is measured at 5.7 mmol/L (standard reference range: 3.4 - 5.1 mmol/L). This mild elevation is common in patients on Telmisartan 40mg, which reduces distal tubular potassium excretion. A repeat non-hemolyzed draw is recommended in 10-14 days.",
      sources: ["CMP Lab Report (Dec 2024)", "LOINC 2823-3"],
      followUps: ["What foods are high in potassium?", "Should I increase hydration to 2.5L?"],
    };
  } else if (q.includes("creatinine") || q.includes("1.6")) {
    return {
      text: "Your serum creatinine is 1.60 mg/dL (lab reference range: 0.50 - 1.20 mg/dL). While elevated compared to your 2020 baseline of 0.95 mg/dL, creatinine can fluctuate with hydration and ARB therapy. Maintain 2.5L daily hydration.",
      sources: ["Renal Function Panel", "LOINC 2160-0"],
      followUps: ["Explain eGFR calculation", "What questions for Dr. Sterling?"],
    };
  }

  return {
    text: `Based on your verified medical records (${patientName}), vital signs (BP: 116/66 mmHg, HR: 72 bpm, SpO2: 98%) are well-controlled. Your metabolic panel is stable with only Potassium (5.7 mmol/L) and Creatinine (1.6 mg/dL) flagged for physician review.`,
    sources: ["Verified ABHA Health Records", "Sunrise Haven Hospital Portal"],
    followUps: ["Forecast my next test outcome", "Check my allergy contraindications"],
  };
}
