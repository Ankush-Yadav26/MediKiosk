import React, { createContext, useState, useContext } from 'react';

const ConsultationContext = createContext();

const translations = {
  English: {
    dataConsent: 'Data consent', consentIntro: "We'll craft a custom roadmap by analyzing your symptoms and medical records to prepare a summary for your doctor.", whatWeCollect: 'What we collect', complaints: 'Your spoken or typed health complaints', documents: 'Uploaded medical documents', demographics: 'Basic demographic details', understandProceed: 'Understand & proceed', cancel: 'Cancel', chooseLanguage: 'Choose language', troubling: 'What is troubling you?', quickOptions: 'Quick options (touch)', continue: 'Continue', analyzing: 'Analyzing...', typeResponse: 'Or type your response', history: 'Clinical history', analyzingHistory: 'Analyzing history...', submitAnswer: 'Submit answer', selectAllThatApply: 'Select all that apply', typeAnswer: 'Type your answer here...', skipDocuments: 'Skip to documents', records: 'Medical records', uploadDescription: 'Upload lab reports, prescriptions, or discharge summaries.', dropDocument: 'Drop your document here', chooseFile: 'Choose file', skipContinue: 'Skip & continue', processContinue: 'Process & continue', uploading: 'Uploading...', processing: 'Processing...', uploaded: 'Uploaded', extracted: 'Extracted', preparingSummary: 'Preparing your summary', summaryDescription: 'Our AI is analyzing your clinical history and medical documents to prepare a structured summary for your doctor.', allSet: "You're all set!", sentToDoctor: 'Your clinical history has been sent to the doctor. Please take a seat in the waiting area.', finish: 'Finish', tryAgain: 'Try again', yourSummary: 'Your consultation summary', noSummary: 'No summary was generated.'
  },
  Hindi: {
    dataConsent: 'डेटा सहमति', consentIntro: 'आपके लक्षणों और पिछले मेडिकल रिकॉर्ड का विश्लेषण करके डॉक्टर के लिए एक स्पष्ट सारांश तैयार किया जाएगा।',
    whatWeCollect: 'हम क्या एकत्र करते हैं', complaints: 'आपकी बोली या लिखी हुई स्वास्थ्य संबंधी शिकायतें', documents: 'अपलोड किए गए मेडिकल दस्तावेज़', demographics: 'बुनियादी व्यक्तिगत जानकारी',
    understandProceed: 'समझ गया, आगे बढ़ें', cancel: 'रद्द करें', chooseLanguage: 'भाषा चुनें', troubling: 'आपको क्या परेशानी है?', quickOptions: 'त्वरित विकल्प', continue: 'आगे बढ़ें', analyzing: 'विश्लेषण हो रहा है...', typeResponse: 'या अपना जवाब लिखें',
    history: 'क्लिनिकल इतिहास', analyzingHistory: 'इतिहास का विश्लेषण हो रहा है...', submitAnswer: 'जवाब जमा करें', selectAllThatApply: 'सभी लागू विकल्प चुनें', typeAnswer: 'अपना जवाब यहाँ लिखें...', skipDocuments: 'दस्तावेज़ों पर जाएँ', records: 'मेडिकल रिकॉर्ड', uploadDescription: 'लैब रिपोर्ट, प्रिस्क्रिप्शन या डिस्चार्ज सारांश अपलोड करें।', dropDocument: 'दस्तावेज़ यहाँ डालें', chooseFile: 'फाइल चुनें', skipContinue: 'छोड़ें और आगे बढ़ें', processContinue: 'प्रोसेस करें और आगे बढ़ें', uploading: 'अपलोड हो रहा है...', processing: 'प्रोसेस हो रहा है...', uploaded: 'अपलोड हो गया', extracted: 'जानकारी निकाली गई', preparingSummary: 'आपका सारांश तैयार हो रहा है', summaryDescription: 'AI आपके क्लिनिकल इतिहास और मेडिकल दस्तावेज़ों का विश्लेषण कर रहा है।', allSet: 'सब तैयार है!', sentToDoctor: 'आपका क्लिनिकल इतिहास डॉक्टर को भेज दिया गया है। कृपया प्रतीक्षा क्षेत्र में बैठें।', finish: 'समाप्त करें', tryAgain: 'फिर से कोशिश करें', yourSummary: 'आपका परामर्श सारांश', noSummary: 'कोई सारांश तैयार नहीं हुआ।'
  }
};

export const useConsultation = () => useContext(ConsultationContext);

// --- localStorage helpers ---
const STORAGE_KEYS = {
  PATIENT: 'mk_patient',
  LANGUAGE: 'mk_language',
  SUMMARY: 'mk_summary',
};

const readStorage = (key, fallback = null) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // storage quota exceeded or private mode — silently ignore
  }
};

export const ConsultationProvider = ({ children }) => {
  // Rehydrate patient, language and summary from localStorage on first load
  const [patient, setPatientState] = useState(() => readStorage(STORAGE_KEYS.PATIENT, null));
  const [session, setSession] = useState(null);
  const [language, setLanguageState] = useState(() => readStorage(STORAGE_KEYS.LANGUAGE, 'English'));
  const [consent, setConsent] = useState(false);
  const [summary, setSummaryState] = useState(() => readStorage(STORAGE_KEYS.SUMMARY, null));

  // Wrap setPatient so it always syncs to localStorage
  const setPatient = (value) => {
    writeStorage(STORAGE_KEYS.PATIENT, value);
    setPatientState(value);
  };

  // Wrap setLanguage so it always syncs to localStorage
  const setLanguage = (value) => {
    writeStorage(STORAGE_KEYS.LANGUAGE, value);
    setLanguageState(value);
  };

  // Wrap setSummary so it always syncs to localStorage
  const setSummary = (value) => {
    writeStorage(STORAGE_KEYS.SUMMARY, value);
    setSummaryState(value);
  };

  const t = (key) => translations[language]?.[key] || key;

  const value = {
    patient,
    setPatient,
    session,
    setSession,
    language,
    setLanguage,
    consent,
    setConsent,
    summary,
    setSummary,
    t
  };

  return (
    <ConsultationContext.Provider value={value}>
      {children}
    </ConsultationContext.Provider>
  );
};
