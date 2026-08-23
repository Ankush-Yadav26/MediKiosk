import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Mic, FileText, Lock, ArrowRight, X, Volume2, CheckCircle2, Sparkles } from 'lucide-react';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';

const ConsentPage = () => {
  const navigate = useNavigate();
  const { patient, language, setLanguage, setConsent, t } = useConsultation();
  const [loading, setLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const isHindi = language === 'Hindi';

  const handleConsent = async (status) => {
    if (status === 'declined') {
      setConsent(false);
      navigate('/');
      api.post('/consent', { patientId: patient?.patientId || 'MK-DEMO', status }).catch(console.error);
      return;
    }
    setLoading(true);
    try {
      await api.post('/consent', {
        patientId: patient?.patientId || 'MK-DEMO',
        status
      });
      setConsent(status === 'given');
      if (status === 'given') {
        navigate('/complaint');
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  // Browser speech synthesis for low-literacy audio readout
  const handleSpeakConsent = () => {
    if (!window.speechSynthesis) return;
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }
    const textToRead = isHindi
      ? 'डेटा सहमति। आपके लक्षणों और पिछले मेडिकल रिकॉर्ड का सुरक्षित विश्लेषण करके डॉक्टर के लिए सारांश तैयार किया जाएगा। आपकी जानकारी केवल आपके डॉक्टर के साथ साझा की जाएगी।'
      : 'Data Consent. We will securely analyze your symptoms and medical records to prepare a summary for your doctor. Your data is private and only shared with your care team.';

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = isHindi ? 'hi-IN' : 'en-US';
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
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
        {/* ─── Header & Language Switcher ──────────────────────────── */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 text-white mb-4 shadow-lg shadow-blue-600/25">
            <ShieldCheck size={28} />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase text-blue-700 bg-blue-50 border border-blue-200/80 mb-2 block mx-auto w-fit">
            <Sparkles size={12} className="text-blue-600" />
            DPDP Act & HIPAA Compliant
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-2">
            {t('dataConsent')}
          </h1>

          <p className="text-sm md:text-base text-slate-500 font-medium max-w-xl mx-auto mb-6">
            {t('consentIntro')}
          </p>

          {/* Language Selector + Audio Button */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center bg-white/90 border-2 border-slate-200 p-1 rounded-full shadow-sm">
              {['English', 'Hindi'].map((option) => (
                <button
                  key={option}
                  onClick={() => setLanguage(option)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
                    language === option
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-blue-600'
                  }`}
                >
                  {option === 'Hindi' ? 'हिन्दी' : option}
                </button>
              ))}
            </div>

            <button
              onClick={handleSpeakConsent}
              className={`inline-flex items-center gap-1.5 border-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all cursor-pointer shadow-sm ${
                isPlayingAudio
                  ? 'bg-blue-600 border-blue-600 text-white animate-pulse'
                  : 'border-slate-200 bg-white/90 text-slate-700 hover:border-blue-600 hover:text-blue-600'
              }`}
              title="Read out consent audio"
            >
              <Volume2 size={14} />
              <span>{isPlayingAudio ? (isHindi ? 'रोकें' : 'Stop') : (isHindi ? 'सुनें' : 'Listen')}</span>
            </button>
          </div>
        </div>

        {/* ─── 3 Interactive Privacy & Collection Cards ──────────────── */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {/* Card 1: Symptoms */}
          <div className="bg-white/90 backdrop-blur-xl border-2 border-blue-100 rounded-3xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-blue-300 transition-all">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 border border-blue-100">
                <Mic size={20} />
              </div>
              <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wide mb-1">
                {isHindi ? 'लक्षण और इतिहास' : 'Symptom Intake'}
              </h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                {isHindi
                  ? 'आपकी बोली या लिखी हुई स्वास्थ्य संबंधी शिकायतें AI द्वारा रिकॉर्ड की जाती हैं।'
                  : 'Your spoken or typed health complaints are transcribed to structure your case.'}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-blue-600 uppercase flex items-center gap-1">
              <CheckCircle2 size={13} /> {isHindi ? 'डॉक्टर के लिए' : 'Doctor-ready'}
            </div>
          </div>

          {/* Card 2: Documents */}
          <div className="bg-white/90 backdrop-blur-xl border-2 border-indigo-100 rounded-3xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-indigo-300 transition-all">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 border border-indigo-100">
                <FileText size={20} />
              </div>
              <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wide mb-1">
                {isHindi ? 'मेडिकल दस्तावेज़' : 'Medical Records'}
              </h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                {isHindi
                  ? 'अपलोड की गई पुरानी पर्चियां और लैब रिपोर्ट्स का सुरक्षित विश्लेषण होता है।'
                  : 'Uploaded prescriptions and lab reports are processed into a medical timeline.'}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-indigo-600 uppercase flex items-center gap-1">
              <CheckCircle2 size={13} /> {isHindi ? 'OCR एक्सट्रैक्शन' : 'OCR Extraction'}
            </div>
          </div>

          {/* Card 3: Privacy */}
          <div className="bg-white/90 backdrop-blur-xl border-2 border-emerald-100 rounded-3xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-emerald-300 transition-all">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 border border-emerald-100">
                <Lock size={20} />
              </div>
              <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wide mb-1">
                {isHindi ? 'गोपनीयता और सुरक्षा' : 'Private & Governed'}
              </h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                {isHindi
                  ? 'डेटा केवल आपके डॉक्टर को दिखाया जाता है और किसी तीसरे पक्ष को नहीं बेचा जाता।'
                  : 'Data is strictly shared with your treating doctor and never sold to third parties.'}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-emerald-600 uppercase flex items-center gap-1">
              <CheckCircle2 size={13} /> {isHindi ? 'सुरक्षित और निजी' : '100% Secure'}
            </div>
          </div>
        </div>

        {/* ─── Action Buttons ──────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <button
            onClick={() => handleConsent('given')}
            disabled={loading}
            className="btn-shimmer w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white font-bold py-3.5 px-6 rounded-full text-xs md:text-sm tracking-wider uppercase transition-all shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            {loading ? (isHindi ? 'प्रोसेस हो रहा है...' : 'Processing...') : t('understandProceed')}
            {!loading && <ArrowRight size={16} />}
          </button>

          <button
            onClick={() => handleConsent('declined')}
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-600 hover:text-slate-900 font-bold py-3.5 px-6 rounded-full text-xs md:text-sm tracking-wider uppercase transition-all cursor-pointer shadow-sm"
          >
            <X size={15} /> {t('cancel')}
          </button>
        </div>

        {/* Micro Footer Notice */}
        <p className="text-center text-[11px] text-slate-400 mt-6 font-medium">
          {isHindi
            ? 'सहमति देकर आप क्लिनिकल इतिहास और दस्तावेज़ प्रोसेसिंग की अनुमति देते हैं।'
            : 'By proceeding, you authorize pre-consultation intake and document processing.'}
        </p>
      </div>
    </>
  );
};

export default ConsentPage;
