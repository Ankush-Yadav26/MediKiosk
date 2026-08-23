import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';
import { FileText, Stethoscope, Sparkles, Activity, ShieldCheck } from 'lucide-react';

const ReviewPage = () => {
  const navigate = useNavigate();
  const { patient, language, setSummary, t } = useConsultation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    generateSummary();
  }, []);

  const generateSummary = async () => {
    try {
      const patientId = patient?.patientId || 'MK-DEMO';
      const response = await api.post('/ai/generate-summary', { patientId, language });
      setSummary(response.data.data.summary);
      setTimeout(() => {
        navigate('/done');
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to generate summary. Please try again.');
      setLoading(false);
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

      <div className="relative z-10 flex flex-col items-center justify-center py-20 text-center max-w-xl mx-auto animate-fade-in-up">
        {loading ? (
          <div className="bg-white/92 backdrop-blur-xl border border-white/90 rounded-[2.5rem] p-10 md:p-14 shadow-2xl shadow-blue-950/10 flex flex-col items-center w-full">
            {/* Pulsing AI Spinner */}
            <div className="relative mb-6">
              <div className="w-24 h-24 rounded-full border-4 border-blue-100 animate-radar" />
              <div className="w-20 h-20 border-4 border-blue-600 rounded-full border-t-transparent animate-spin absolute top-2 left-2" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/30">
                  <Stethoscope size={24} />
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase text-blue-700 bg-blue-50 border border-blue-200/80 mb-3">
              <Sparkles size={12} className="text-blue-600 animate-pulse" />
              Step 4 of 4: AI Synthesis
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-2 tracking-tight">
              {t('preparingSummary')}
            </h2>
            <p className="text-slate-500 text-sm max-w-sm font-medium leading-relaxed">
              {t('summaryDescription')}
            </p>

            <div className="mt-8 flex items-center gap-2 text-xs font-bold text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Evidence-linking clinical symptoms & extracted lab tests...</span>
            </div>
          </div>
        ) : (
          <div className="bg-white/92 backdrop-blur-xl border border-white/90 rounded-[2.5rem] p-10 shadow-2xl shadow-blue-950/10 flex flex-col items-center w-full">
            <div className="w-16 h-16 bg-red-50 border border-red-200 text-red-600 rounded-2xl flex items-center justify-center mb-5 shadow-sm">
              <FileText size={32} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Something went wrong</h2>
            <p className="text-slate-500 text-sm max-w-sm mb-6 font-medium">{error}</p>
            <button 
              onClick={generateSummary}
              className="btn-shimmer bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold py-3.5 px-8 rounded-full text-xs uppercase tracking-wider transition-all shadow-lg shadow-blue-600/25 cursor-pointer"
            >
              {t('tryAgain')}
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default ReviewPage;
