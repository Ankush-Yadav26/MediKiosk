class MockProvider {
  async extractHistory(transcript, currentHistory = {}) {
    const t = transcript.toLowerCase();
    const result = { ...currentHistory };

    // Helper: extract Answer: ... from transcript if present
    const answerMatch = transcript.match(/Answer:\s*([\s\S]+)$/i);
    const answerText = answerMatch ? answerMatch[1].trim() : transcript.trim();
    const questionMatch = transcript.match(/Question:\s*([\s\S]+?)\s*Answer:/i);
    const questionText = questionMatch ? questionMatch[1].toLowerCase() : '';

    // Extract Chief Complaint & Associated Symptoms from initial statement
    if (!result.chiefComplaint) {
      if (t.includes('chest pain') || t.includes('सीने में दर्द')) {
        result.chiefComplaint = 'Chest Pain';
      } else if (t.includes('fever') || t.includes('bukhar') || t.includes('बुखार')) {
        result.chiefComplaint = 'Fever';
      } else if (t.includes('cough') || t.includes('khansi') || t.includes('खांसी')) {
        result.chiefComplaint = 'Cough';
      } else if (t.includes('headache') || t.includes('सिरदर्द')) {
        result.chiefComplaint = 'Headache';
      } else if (t.includes('stomach') || t.includes('पेट दर्द')) {
        result.chiefComplaint = 'Stomach Pain';
      } else if (t.includes('breath') || t.includes('सांस')) {
        result.chiefComplaint = 'Breathlessness';
      } else {
        result.chiefComplaint = transcript.substring(0, 50);
      }
    }

    // Extract multiple complaints if user selected multiple (e.g. Cough and Chest Pain)
    result.associatedSymptoms = result.associatedSymptoms || [];
    if ((t.includes('cough') || t.includes('खांसी')) && result.chiefComplaint !== 'Cough') {
      if (!result.associatedSymptoms.includes('Cough')) result.associatedSymptoms.push('Cough');
    }
    if ((t.includes('fever') || t.includes('बुखार')) && result.chiefComplaint !== 'Fever') {
      if (!result.associatedSymptoms.includes('Fever')) result.associatedSymptoms.push('Fever');
    }
    if ((t.includes('chest') || t.includes('सीने में दर्द')) && result.chiefComplaint !== 'Chest Pain') {
      if (!result.associatedSymptoms.includes('Chest Pain')) result.associatedSymptoms.push('Chest Pain');
    }
    if ((t.includes('headache') || t.includes('सिरदर्द')) && result.chiefComplaint !== 'Headache') {
      if (!result.associatedSymptoms.includes('Headache')) result.associatedSymptoms.push('Headache');
    }
    if (t.includes('sweating') || t.includes('पसीना')) {
      if (!result.associatedSymptoms.includes('Heavy Sweating')) result.associatedSymptoms.push('Heavy Sweating');
    }
    if (t.includes('breath') || t.includes('सांस')) {
      if (!result.associatedSymptoms.includes('Difficulty Breathing')) result.associatedSymptoms.push('Difficulty Breathing');
    }

    // 1. Allergies
    if (questionText.includes('allerg') || questionText.includes('एलर्जी')) {
      result.allergies = answerText;
    }

    // 2. Duration
    if (questionText.includes('how many days') || questionText.includes('how long') || questionText.includes('कितने दिन') || questionText.includes('समय')) {
      result.duration = answerText;
    } else if (!result.duration && (t.includes('day') || t.includes('week') || t.includes('month') || t.includes('din') || t.includes('hours'))) {
      result.duration = answerText;
    }

    // 3. Severity
    if (questionText.includes('severe') || questionText.includes('scale') || questionText.includes('तेज') || questionText.includes('तीव्रता') || /^[0-9]+(\s*out of\s*10)?$/.test(answerText.trim())) {
      result.severity = answerText.includes('out of') ? answerText : `${answerText} out of 10`;
    }

    // 4. Onset
    if (questionText.includes('onset') || questionText.includes('sudden') || questionText.includes('gradual') || questionText.includes('अचानक') || questionText.includes('शुरू')) {
      result.onset = answerText;
    }

    // 5. Radiation / Location
    if (questionText.includes('travel') || questionText.includes('radiate') || questionText.includes('location') || questionText.includes('कहाँ') || questionText.includes('फैल')) {
      result.radiation = answerText;
      result.location = answerText;
    }

    // 6. Character / Type
    if (questionText.includes('describe') || questionText.includes('type') || questionText.includes('feel like') || questionText.includes('character') || questionText.includes('sharp') || questionText.includes('pressure') || questionText.includes('phlegm') || questionText.includes('कैसा')) {
      result.character = answerText;
    }

    // 7. Past Medical History
    if (questionText.includes('past') || questionText.includes('condition') || questionText.includes('disease') || questionText.includes('बीमारी')) {
      result.pastMedicalHistory = answerText;
    }

    // 8. Current Medications
    if (questionText.includes('medicine') || questionText.includes('medication') || questionText.includes('दवा')) {
      result.currentMedications = answerText;
    }

    // Fallback assignment based on question context
    if (questionText && answerText) {
      if (questionText.includes('allerg') && !result.allergies) result.allergies = answerText;
      if (questionText.includes('onset') && !result.onset) result.onset = answerText;
      if (questionText.includes('radiation') && !result.radiation) result.radiation = answerText;
      if (questionText.includes('medication') && !result.currentMedications) result.currentMedications = answerText;
    }

    return result;
  }

  async generateNextQuestion(currentHistory = {}, language = 'English', missingFields = []) {
    const isHindi = language === 'Hindi';
    const cc = (currentHistory.chiefComplaint || '').toLowerCase();
    const symptoms = (currentHistory.associatedSymptoms || []).map(s => s.toLowerCase());
    const isChestPain = cc.includes('chest') || symptoms.some(s => s.includes('chest'));
    const isCough = cc.includes('cough') || symptoms.some(s => s.includes('cough'));

    // ── SPECIFIC CLINICAL PROBING FOR CHEST PAIN ─────────────────────────
    if (isChestPain) {
      // 1. Radiation (Emergency Triage Question)
      if (!currentHistory.radiation && !currentHistory.location) {
        return isHindi
          ? { question: 'क्या सीने का दर्द आपके बाएं हाथ, गर्दन, जबड़े या पीठ की तरफ फैलता है?', type: 'options', options: ['बाएं हाथ की तरफ (Left arm)', 'गर्दन / जबड़े की तरफ (Jaw/Neck)', 'पीठ की तरफ (Back)', 'नहीं, सिर्फ सीने में है'], targetField: 'location' }
          : { question: 'Does the chest pain travel anywhere, such as your left arm, neck, jaw, or back?', type: 'options', options: ['Radiates to left arm', 'Radiates to neck / jaw', 'Radiates to back', 'No, localized in chest only'], targetField: 'location' };
      }

      // 2. Character of Pain
      if (!currentHistory.character) {
        return isHindi
          ? { question: 'सीने का दर्द कैसा महसूस होता है?', type: 'options', options: ['भारी दबाव / जकड़न (Heavy pressure)', 'तेज़ चुभने वाला (Sharp stab)', 'जलन जैसा (Burning sensation)', 'हल्का मीठा दर्द (Dull ache)'], targetField: 'character' }
          : { question: 'How would you describe the chest discomfort?', type: 'options', options: ['Heavy squeezing pressure', 'Sharp stabbing pain', 'Burning / acidity-like', 'Mild dull ache'], targetField: 'character' };
      }
    }

    // ── SPECIFIC CLINICAL PROBING FOR COUGH ──────────────────────────────
    if (isCough && !currentHistory.character) {
      return isHindi
        ? { question: 'खांसी कैसी है — सूखी है या बलगम के साथ?', type: 'options', options: ['सूखी खांसी (Dry cough)', 'बलगम के साथ (With phlegm/mucus)', 'रात में ज्यादा होती है'], targetField: 'character' }
        : { question: 'What type of cough are you experiencing?', type: 'options', options: ['Dry irritating cough', 'Wet cough with phlegm/mucus', 'Worse during night/lying down'], targetField: 'character' };
    }

    // ── STANDARD CLINICAL DIMENSIONS ────────────────────────────────────

    // Duration
    if (!currentHistory.duration) {
      return isHindi
        ? { question: 'यह समस्या कितने समय से हो रही है?', type: 'options', options: ['कुछ घंटों से', '1-2 दिन से', '3-5 दिन से', '1 सप्ताह से अधिक'], targetField: 'duration' }
        : { question: 'How long have you had these symptoms?', type: 'options', options: ['Few hours ago', '1–2 days', '3–5 days', 'More than a week'], targetField: 'duration' };
    }

    // Severity (Scale 1 to 10)
    if (!currentHistory.severity) {
      return isHindi
        ? { question: 'तकलीफ कितनी तेज है? (1 से 10 के पैमाने पर चुनें)', type: 'scale', options: ['1','2','3','4','5','6','7','8','9','10'], targetField: 'severity' }
        : { question: 'How severe is your discomfort on a scale of 1 to 10?', type: 'scale', options: ['1','2','3','4','5','6','7','8','9','10'], targetField: 'severity' };
    }

    // Associated Symptoms
    if (!currentHistory.associatedSymptoms || currentHistory.associatedSymptoms.length === 0) {
      return isHindi
        ? { question: 'क्या आपको इनमें से कोई अन्य लक्षण भी हैं?', type: 'multi_options', options: ['तेज पसीना', 'सांस लेने में तकलीफ', 'उल्टी या मितली', 'सिरदर्द', 'चक्कर आना', 'कोई नहीं'], targetField: 'associatedSymptoms' }
        : { question: 'Are you experiencing any of these associated symptoms?', type: 'multi_options', options: ['Heavy sweating', 'Difficulty breathing', 'Nausea / Vomiting', 'Headache', 'Dizziness', 'None of these'], targetField: 'associatedSymptoms' };
    }

    // Onset
    if (!currentHistory.onset) {
      return isHindi
        ? { question: 'यह लक्षण अचानक शुरू हुए या धीरे-धीरे बढ़े?', type: 'options', options: ['अचानक (Sudden onset)', 'धीरे-धीरे (Gradual)', 'शारीरिक मेहनत के बाद'], targetField: 'onset' }
        : { question: 'Did your symptoms begin suddenly or develop gradually?', type: 'options', options: ['Sudden onset', 'Gradual progression', 'After physical exertion'], targetField: 'onset' };
    }

    // Allergies
    if (!currentHistory.allergies) {
      return isHindi
        ? { question: 'क्या आपको किसी दवा या खाने की चीज़ से कोई एलर्जी है?', type: 'options', options: ['कोई एलर्जी नहीं (None)', 'दवा से एलर्जी', 'धूल/पराग से एलर्जी', 'अन्य एलर्जी'], targetField: 'allergies' }
        : { question: 'Are you allergic to any medicines or foods?', type: 'options', options: ['No / None known', 'Penicillin / Sulfa', 'Food allergies', 'Dust / Pollen'], targetField: 'allergies' };
    }

    // Past Medical History
    if (!currentHistory.pastMedicalHistory) {
      return isHindi
        ? { question: 'क्या पहले से कोई बीमारी है (जैसे बीपी, शुगर, दिल की बीमारी)?', type: 'options', options: ['कोई बीमारी नहीं', 'हाई बीपी (Hypertension)', 'शुगर (Diabetes)', 'दमा (Asthma)', 'हार्ट की समस्या'], targetField: 'pastMedicalHistory' }
        : { question: 'Do you have any existing medical conditions (like BP or Diabetes)?', type: 'options', options: ['No known conditions', 'Hypertension (High BP)', 'Type 2 Diabetes', 'Asthma / Respiratory', 'Heart condition'], targetField: 'pastMedicalHistory' };
    }

    // Current Medications
    if (!currentHistory.currentMedications) {
      return isHindi
        ? { question: 'क्या आप अभी नियमित रूप से कोई दवा ले रहे हैं?', type: 'options', options: ['कोई दवा नहीं ले रहे', 'बीपी की दवा', 'शुगर की दवा', 'दर्द निवारक दवाएं'], targetField: 'currentMedications' }
        : { question: 'Are you currently taking any regular medications?', type: 'options', options: ['No regular medications', 'Blood pressure pills', 'Diabetes medications', 'Painkillers / Antibiotics'], targetField: 'currentMedications' };
    }

    // Final Completion Question
    return isHindi
      ? { question: 'क्या आप डॉक्टर को कुछ और विशेष बताना चाहेंगे?', type: 'text', options: [], targetField: 'reviewOfSystems' }
      : { question: 'Is there anything else you would like to mention to the doctor?', type: 'text', options: [], targetField: 'reviewOfSystems' };
  }

  async extractDocument(textOrFile) {
    return {
      documentType: 'lab_report',
      diagnoses: ['Type 2 Diabetes Mellitus'],
      medications: [
        { name: 'Metformin', dose: '500 mg', frequency: 'BD' }
      ],
      labResults: [
        { test: 'Hemoglobin', value: '9.2', unit: 'g/dL', referenceRange: '12-16' },
        { test: 'Glucose (Fasting)', value: '168', unit: 'mg/dL', referenceRange: '70-100' }
      ],
      procedures: [],
      confidence: { 'Hemoglobin': '94%', 'Metformin': '97%', 'Glucose (Fasting)': '99%' }
    };
  }

  async generateSummary(history, documents, redFlags, language = 'English') {
    const lang = language === 'Hindi';
    const docMeds = documents.flatMap(d => d.medications || []).map(m => `${m.name} ${m.dose || ''} ${m.frequency || ''}`.trim());
    const docLabs = documents.flatMap(d => d.labResults || []).map(l => `${l.test}: ${l.value} ${l.unit || ''}`).filter(Boolean);
    const docSource = documents.length > 0 ? `Uploaded document (${documents[0].fileName || 'report'})` : 'No documents uploaded';

    return {
      chiefComplaint: {
        value: history.chiefComplaint || (lang ? 'उल्लेख नहीं किया गया' : 'Not specified'),
        source: 'Patient voice/touch response'
      },
      historyOfPresentIllness: {
        value: lang
          ? `मरीज को ${history.chiefComplaint || 'लक्षण'} ${history.duration || 'कुछ समय'} से हैं। तीव्रता: ${history.severity || 'नहीं बताई'}। शुरुआत: ${history.onset || 'नहीं बताई'}। लक्षण प्रकार: ${history.character || 'सामान्य'}। संबंधित लक्षण: ${history.associatedSymptoms?.join(', ') || 'कोई नहीं'}.`
          : `Patient presents with ${history.chiefComplaint || 'symptoms'} for ${history.duration || 'unspecified duration'}. Severity: ${history.severity || 'not reported'}. Onset: ${history.onset || 'not specified'}. Character: ${history.character || 'not specified'}. Associated symptoms: ${history.associatedSymptoms?.join(', ') || 'none reported'}.`,
        source: 'Patient responses during intake'
      },
      pastMedicalHistory: {
        value: history.pastMedicalHistory || history.existingDiseases || (lang ? 'कोई बड़ी बीमारी नहीं बताई' : 'None reported'),
        source: 'Patient registration profile'
      },
      currentMedications: {
        value: docMeds.length > 0 ? docMeds : (history.currentMedications || (lang ? 'कोई दवा नहीं बताई' : 'None reported')),
        source: docMeds.length > 0 ? docSource : 'Patient response'
      },
      allergies: {
        value: history.allergies || (lang ? 'कोई एलर्जी नहीं बताई' : 'No known allergies'),
        source: 'Patient registration profile'
      },
      familyHistory: {
        value: history.familyHistory
          ? (typeof history.familyHistory === 'object'
              ? Object.entries(history.familyHistory).filter(([,v]) => v === true).map(([k]) => k).join(', ') || (lang ? 'कोई नहीं' : 'None')
              : history.familyHistory)
          : (lang ? 'नहीं बताया' : 'None'),
        source: 'Patient registration profile'
      },
      previousInvestigations: {
        value: docLabs.length > 0 ? docLabs : (lang ? 'कोई जांच रिपोर्ट नहीं मिली' : 'No investigation reports found'),
        source: docLabs.length > 0 ? docSource : 'No documents uploaded'
      },
      potentialRedFlags: {
        value: redFlags.map(r => r.message),
        source: 'Automated triage rule-based detection — requires clinical verification. Not a diagnosis.'
      }
    };
  }

  async transcribeAudio(audioBuffer, mimeType) {
    return "Mujhe pichle 3 din se teez bukhar hai aur khansi ke saath gale me dard hai.";
  }
}

module.exports = MockProvider;
