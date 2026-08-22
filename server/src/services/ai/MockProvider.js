class MockProvider {
  async extractHistory(transcript, currentHistory) {
    const t = transcript.toLowerCase();
    const result = { ...currentHistory };
    
    if (t.includes('fever') || t.includes('bukhar')) {
      result.chiefComplaint = 'Fever';
      result.associatedSymptoms = result.associatedSymptoms || [];
      if (t.includes('cough') || t.includes('khansi')) result.associatedSymptoms.push('Cough');
      if (t.includes('3 days') || t.includes('teen din')) result.duration = '3 days';
    } else if (t.includes('chest pain') || t.includes('dard')) {
      result.chiefComplaint = 'Chest Pain';
      if (t.includes('sweating')) result.associatedSymptoms = ['Sweating'];
      if (t.includes('breathing') || t.includes('sans')) result.associatedSymptoms = ['Difficulty breathing'];
      if (t.includes('left arm')) result.radiation = 'Left arm';
    } else if (t.includes('diabetes')) {
      result.chiefComplaint = 'Diabetes Follow-up';
    } else if (!result.chiefComplaint) {
      result.chiefComplaint = transcript.substring(0, 50);
    }

    return result;
  }

  async generateNextQuestion(currentHistory, language = 'English') {
    if (language === 'Hindi') {
      if (!currentHistory.chiefComplaint) return { question: 'आपको क्या परेशानी हो रही है?', type: 'text', options: [] };
      if (currentHistory.chiefComplaint.toLowerCase() === 'fever') {
        if (!currentHistory.duration) return { question: 'आपको कितने दिनों से बुखार है?', type: 'text', options: ['1 दिन', '2 दिन', '3 दिन', '3 दिन से अधिक'] };
        if (!currentHistory.associatedSymptoms?.includes('Chills')) return { question: 'क्या आपको ठंड या कंपकंपी लग रही है?', type: 'options', options: ['हाँ', 'नहीं'] };
        return { question: 'क्या आपने बुखार के लिए कोई दवा ली है?', type: 'text', options: [] };
      }
      return { question: 'क्या आप कुछ और बताना चाहेंगे?', type: 'text', options: [] };
    }
    if (!currentHistory.chiefComplaint) {
      return { question: 'Can you tell me more about what is troubling you?', type: 'text', options: [] };
    }
    
    const cc = currentHistory.chiefComplaint.toLowerCase();
    
    if (cc === 'fever') {
      if (!currentHistory.duration) return { question: 'How many days have you had this fever?', type: 'text', options: ['1 day', '2 days', '3 days', 'More than 3 days'] };
      if (!currentHistory.associatedSymptoms?.includes('Chills')) return { question: 'Are you experiencing any chills or shivering?', type: 'options', options: ['Yes', 'No'] };
      return { question: 'Which symptoms are you experiencing?', type: 'multi_options', options: ['Chills', 'Headache', 'Body ache', 'Sore throat', 'None of these'] };
    }
    
    if (cc === 'chest pain') {
      if (!currentHistory.severity) return { question: 'How severe is your pain on a scale of 1 to 10?', type: 'scale', options: ['1','2','3','4','5','6','7','8','9','10'] };
      if (!currentHistory.radiation) return { question: 'Does the pain travel anywhere else, like your arm or jaw?', type: 'options', options: ['Left arm', 'Right arm', 'Jaw', 'Back', 'No'] };
      return { question: 'How long does the pain usually last?', type: 'text', options: [] };
    }

    return { question: 'Is there anything else you would like to add?', type: 'text', options: [] };
  }

  async extractDocument(textOrFile) {
    // Mock extraction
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
    if (language === 'Hindi') {
      return {
        chiefComplaint: history.chiefComplaint || 'उल्लेख नहीं किया गया',
        historyOfPresentIllness: `मरीज को ${history.chiefComplaint || 'लक्षण'} ${history.duration || 'कुछ समय'} से हैं। संबंधित लक्षण: ${history.associatedSymptoms?.join(', ') || 'कोई नहीं'}.`,
        pastMedicalHistory: ['कोई बड़ी बीमारी ज्ञात नहीं (डेमो)'],
        medications: documents.flatMap(d => d.medications || []).map(m => `${m.name} ${m.dose} ${m.frequency}`),
        previousInvestigations: documents.flatMap(d => d.labResults || []).map(l => `${l.test}: ${l.value} ${l.unit}`),
        potentialRedFlags: redFlags.map(r => r.message)
      };
    }
    return {
      chiefComplaint: history.chiefComplaint || 'Not specified',
      historyOfPresentIllness: `Patient presents with ${history.chiefComplaint || 'symptoms'} for ${history.duration || 'an unspecified duration'}. Associated symptoms include ${history.associatedSymptoms?.join(', ') || 'none reported'}.`,
      pastMedicalHistory: ['No known major illnesses (Mocked)'],
      medications: documents.flatMap(d => d.medications || []).map(m => `${m.name} ${m.dose} ${m.frequency}`),
      previousInvestigations: documents.flatMap(d => d.labResults || []).map(l => `${l.test}: ${l.value} ${l.unit}`),
      potentialRedFlags: redFlags.map(r => r.message)
    };
  }

  async transcribeAudio(audioBuffer, mimeType) {
    return "Mujhe pichle 3 din se teez bukhar hai aur khansi ke saath gale me dard hai.";
  }
}

module.exports = MockProvider;
