import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';
import VoiceInput from '../components/VoiceInput';

const ComplaintPage = () => {
  const navigate = useNavigate();
  const { patient, language, setSession, t } = useConsultation();
  const [transcript, setTranscript] = useState('');
  const [selectedQuickOptions, setSelectedQuickOptions] = useState([]);
  const [processing, setProcessing] = useState(false);

  const quickOptions = language === 'Hindi'
    ? ['बुखार', 'खांसी', 'सीने में दर्द', 'सिरदर्द', 'पेट दर्द', 'डायबिटीज़ जांच']
    : ['Fever', 'Cough', 'Chest Pain', 'Headache', 'Stomach Pain', 'Diabetes Follow-up'];

  const handleQuickOption = (option) => {
    setSelectedQuickOptions((current) => {
      const next = current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option];
      setTranscript(next.join(', '));
      return next;
    });
  };

  const handleContinue = async () => {
    if (!transcript.trim()) return;
    setProcessing(true);
    
    try {
      const patientId = patient?.patientId || 'MK-DEMO';
      const startRes = await api.post('/history/start', {
        patientId,
        language
      });
      const currentSession = startRes.data.data;
      
      const extractRes = await api.post('/ai/extract-history', {
        transcript,
        currentHistory: currentSession.clinicalHistory || {}
      });
      
      const updatedHistory = extractRes.data.data;
      
      await api.post('/history/update', {
        sessionId: currentSession._id,
        clinicalHistory: updatedHistory,
        chiefComplaint: updatedHistory.chiefComplaint || transcript.substring(0, 50)
      });
      
      setSession(currentSession);
      navigate('/history');
    } catch (err) {
      console.error(err);
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-4xl md:text-5xl font-black text-primary mb-12 text-center tracking-tight uppercase">{t('troubling')}</h2>
      
      <div className="mb-10">
        <VoiceInput 
          transcript={transcript}
          onTranscriptChange={setTranscript} 
          isProcessing={processing}
          language={language}
        />
      </div>
      
      <div className="mb-12">
        <label className="block text-sm font-bold tracking-widest uppercase text-primary mb-4 text-center">{t('quickOptions')}</label>
        <div className="quick-options-grid" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {quickOptions.map(opt => (
            <button
              key={opt}
              onClick={() => handleQuickOption(opt)}
              disabled={processing}
              className="quick-option"
              aria-pressed={selectedQuickOptions.includes(opt)}
              style={{
                display: 'flex',
                flex: '1 1 calc(33.333% - 12px)',
                minWidth: '150px',
                minHeight: '56px',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '12px 16px',
                border: selectedQuickOptions.includes(opt) ? '2px solid #222222' : '2px solid #d3d0c9',
                borderRadius: '16px',
                background: selectedQuickOptions.includes(opt) ? '#222222' : '#f4f2ef',
                color: selectedQuickOptions.includes(opt) ? '#f4f2ef' : '#222222',
                fontWeight: 700,
                lineHeight: 1.25,
                textAlign: 'center',
                cursor: 'pointer'
              }}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
      
      <button 
        onClick={handleContinue}
        disabled={processing || !transcript.trim()}
        className="w-full bg-primary hover:bg-primary-dark disabled:bg-[#a09e99] text-surface font-bold py-5 px-6 rounded-full text-lg tracking-widest uppercase transition-all shadow-lg"
      >
        {processing ? t('analyzing') : t('continue')}
      </button>
    </div>
  );
};

export default ComplaintPage;
