import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';
import { FileText, Loader } from 'lucide-react';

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
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {loading ? (
        <>
          <div className="relative mb-8">
            <div className="w-20 h-20 border-4 border-gray-100 rounded-full"></div>
            <div className="w-20 h-20 border-4 border-blue-600 rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <FileText className="text-blue-600" size={24} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('preparingSummary')}</h2>
          <p className="text-gray-500 max-w-sm">{t('summaryDescription')}</p>
        </>
      ) : (
        <>
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
            <FileText size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-500 max-w-sm mb-6">{error}</p>
          <button 
            onClick={generateSummary}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
          >
            {t('tryAgain')}
          </button>
        </>
      )}
    </div>
  );
};

export default ReviewPage;
