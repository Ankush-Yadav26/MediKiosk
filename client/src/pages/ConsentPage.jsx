import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';

const ConsentPage = () => {
  const navigate = useNavigate();
  const { patient, language, setLanguage, setConsent, t } = useConsultation();
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="max-w-3xl mx-auto flex flex-col items-center">
      <h2 className="text-4xl md:text-5xl font-black text-[#222222] mb-8 text-center tracking-tighter uppercase">{t('dataConsent')}</h2>

      <div className="flex items-center gap-3 mb-10" aria-label={t('chooseLanguage')}>
        <span className="text-xs font-bold tracking-widest uppercase text-[#737373]">{t('chooseLanguage')}</span>
        {['English', 'Hindi'].map((option) => (
          <button key={option} onClick={() => setLanguage(option)} className={`px-5 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all ${language === option ? 'bg-[#222222] text-[#f4f2ef]' : 'border border-[#222222] text-[#222222]'}`}>
            {option === 'Hindi' ? 'हिन्दी' : option}
          </button>
        ))}
      </div>
      
      <div className="bg-transparent border-2 border-[#222222] rounded-3xl p-10 mb-12 text-[#222222] space-y-8 w-full shadow-lg">
        <p className="text-xl font-medium leading-relaxed">
          {t('consentIntro')}
        </p>
        <div className="space-y-3 text-base">
          <p className="font-bold tracking-widest uppercase text-sm opacity-60">{t('whatWeCollect')}</p>
          <ul className="list-disc pl-6 font-medium">
            <li>{t('complaints')}</li>
            <li>{t('documents')}</li>
            <li>{t('demographics')}</li>
          </ul>
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 w-full">
        <button 
          onClick={() => handleConsent('given')}
          disabled={loading}
          className="flex-1 bg-[#222222] hover:bg-[#000000] text-[#f4f2ef] font-bold py-5 px-6 rounded-full text-sm tracking-widest uppercase transition-all shadow-md"
        >
          {t('understandProceed')}
        </button>
        <button 
          onClick={() => handleConsent('declined')}
          disabled={loading}
          className="flex-1 bg-transparent hover:bg-[#d3d0c9] border-2 border-[#222222] text-[#222222] font-bold py-5 px-6 rounded-full text-sm tracking-widest uppercase transition-all"
        >
          {t('cancel')}
        </button>
      </div>
    </div>
  );
};

export default ConsentPage;
