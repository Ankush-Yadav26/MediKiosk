import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';
import VoiceInput from '../components/VoiceInput';
import { ArrowLeft, ArrowRight, Sparkles, Check, HeartPulse, Stethoscope, Clock, Zap } from 'lucide-react';

const quickOptionData = {
  English: [
    { label: 'Fever', icon: '🌡️' },
    { label: 'Cough', icon: '🫁' },
    { label: 'Chest Pain', icon: '🫀' },
    { label: 'Headache', icon: '🤕' },
    { label: 'Stomach Pain', icon: '🤢' },
    { label: 'Diabetes Follow-up', icon: '🩸' },
    { label: 'Breathlessness', icon: '😮‍💨' },
    { label: 'Body Ache / Fatigue', icon: '⚡' },
  ],
  Hindi: [
    { label: 'बुखार', icon: '🌡️' },
    { label: 'खांसी', icon: '🫁' },
    { label: 'सीने में दर्द', icon: '🫀' },
    { label: 'सिरदर्द', icon: '🤕' },
    { label: 'पेट दर्द', icon: '🤢' },
    { label: 'डायबिटीज़ जांच', icon: '🩸' },
    { label: 'सांस में तकलीफ', icon: '😮‍💨' },
    { label: 'कमजोरी / बदन दर्द', icon: '⚡' },
  ]
};

const ComplaintPage = () => {
  const navigate = useNavigate();
  const { patient, language, setSession, t } = useConsultation();
  const [transcript, setTranscript] = useState('');
  const [selectedQuickOptions, setSelectedQuickOptions] = useState([]);
  const [processing, setProcessing] = useState(false);

  const isHindi = language === 'Hindi';
  const quickOptions = quickOptionData[language] || quickOptionData.English;

  const handleQuickOption = (optionLabel) => {
    setSelectedQuickOptions((current) => {
      const next = current.includes(optionLabel)
        ? current.filter((item) => item !== optionLabel)
        : [...current, optionLabel];
      
      // If transcript was empty or contains previous selections, update it smoothly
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
      
      let updatedHistory = {};
      try {
        const extractRes = await api.post('/ai/extract-history', {
          transcript,
          currentHistory: currentSession.clinicalHistory || {}
        });
        updatedHistory = extractRes.data.data || {};
      } catch (extractErr) {
        console.warn('extract-history fallback used:', extractErr);
        updatedHistory = { chiefComplaint: transcript.substring(0, 80) };
      }
      
      // Strip internal completeness key before saving
      const { _completeness, ...historyToSave } = updatedHistory;

      await api.post('/history/update', {
        sessionId: currentSession._id,
        clinicalHistory: historyToSave,
        chiefComplaint: historyToSave.chiefComplaint || transcript.substring(0, 80)
      });
      
      setSession(currentSession);
      navigate('/history');
    } catch (err) {
      console.error('handleContinue error:', err);
      setProcessing(false);
    }
  };

  return (
    <>
      {/* ─── Ambient Full-Screen Hospital Background ──────────────── */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/hospital_bg_ambient.jpg')`, opacity: 0.25 }}
      />
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-gradient-to-br from-blue-50/50 via-white/40 to-indigo-50/30 backdrop-blur-[0.5px]" />

      <div className="relative z-10 max-w-3xl mx-auto py-2 md:py-6 animate-fade-in-up">
        {/* Back to Consent Navigation */}
        <button
          onClick={() => navigate('/consent')}
          className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-slate-500 hover:text-blue-600 mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} /> {isHindi ? 'सहमति पृष्ठ पर वापस' : 'Back to Consent'}
        </button>

        {/* ─── Step Indicator & Header ───────────────────────────────── */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-xs font-black tracking-wider uppercase text-blue-700 mb-3 shadow-sm">
            <HeartPulse size={14} className="text-blue-600" />
            <span>{isHindi ? 'चरण 1 / 4: मुख्य लक्षण' : 'Step 1 of 4: Primary Complaint'}</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-2">
            {t('troubling')}
          </h1>
          <p className="text-sm md:text-base text-slate-500 font-medium max-w-lg mx-auto">
            {isHindi 
              ? 'माइक में बोलें या नीचे दिए गए मुख्य लक्षणों पर टैप करें।' 
              : 'Speak into the microphone or tap the common symptom chips below.'}
          </p>
        </div>

        {/* ─── Main Interactive Intake Card ─────────────────────────── */}
        <div className="bg-white/92 backdrop-blur-xl border border-white/90 rounded-[2.5rem] p-6 md:p-8 shadow-xl shadow-blue-950/5 space-y-7 mb-8">
          {/* Voice Recording Capsule + Text Field */}
          <VoiceInput 
            transcript={transcript}
            onTranscriptChange={(val) => {
              setTranscript(val);
            }} 
            isProcessing={processing}
            language={language}
          />

          {/* Quick Touch Symptom Chips */}
          <div>
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-black tracking-wider uppercase text-slate-900 flex items-center gap-1.5">
                <Zap size={14} className="text-blue-600" />
                {t('quickOptions')}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                {isHindi ? 'एक से अधिक चुन सकते हैं' : 'Select all that apply'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {quickOptions.map((opt) => {
                const isSelected = selectedQuickOptions.includes(opt.label);
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleQuickOption(opt.label)}
                    disabled={processing}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-2xl border-2 text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/25 scale-[1.02]'
                        : 'bg-slate-50/70 text-slate-700 border-slate-200 hover:border-blue-400 hover:bg-blue-50'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span>{opt.icon}</span>
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isSelected && (
                      <Check size={14} className="text-white shrink-0 ml-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ─── Action Bar ──────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <button 
            onClick={handleContinue}
            disabled={processing || !transcript.trim()}
            className="btn-shimmer w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white font-bold py-3.5 px-8 rounded-full text-xs md:text-sm tracking-wider uppercase transition-all shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            {processing ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{t('analyzing')}</span>
              </>
            ) : (
              <>
                <span>{t('continue')}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>

          {transcript.trim() && !processing && (
            <button
              onClick={() => {
                setTranscript('');
                setSelectedQuickOptions([]);
              }}
              className="text-xs font-bold tracking-wider uppercase text-slate-500 hover:text-blue-600 px-4 py-2 cursor-pointer transition-colors"
            >
              {isHindi ? 'रीसेट' : 'Reset'}
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default ComplaintPage;
