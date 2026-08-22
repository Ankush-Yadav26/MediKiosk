import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { useConsultation } from '../context/ConsultationContext';

const DonePage = () => {
  const navigate = useNavigate();
  const { summary, setSummary, setPatient, setSession, setConsent, t } = useConsultation();

  const handleFinish = () => {
    // Reset context
    setPatient(null);
    setSession(null);
    setConsent(false);
    setSummary(null);
    navigate('/');
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <CheckCircle className="text-green-500 w-24 h-24 mb-6" />
      <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('allSet')}</h2>
      <p className="text-lg text-gray-600 max-w-md mb-8">
        {t('sentToDoctor')}
      </p>
      <div className="w-full max-w-2xl text-left border-2 border-[#222222] rounded-3xl p-6 md:p-8 mb-8 bg-[#f4f2ef]">
        <h3 className="text-xl font-black uppercase tracking-wide mb-5">{t('yourSummary')}</h3>
        {summary ? <div className="space-y-4 text-sm md:text-base">{Object.entries(summary).map(([key, value]) => <div key={key}><p className="text-xs font-bold uppercase tracking-widest text-[#737373] mb-1">{key.replace(/([A-Z])/g, ' $1')}</p><p className="font-medium whitespace-pre-wrap">{Array.isArray(value) ? value.join(', ') || '—' : value || '—'}</p></div>)}</div> : <p className="text-[#737373]">{t('noSummary')}</p>}
      </div>
      <button 
        onClick={handleFinish}
        className="w-full max-w-xs bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
      >
        {t('finish')}
      </button>
    </div>
  );
};

export default DonePage;
