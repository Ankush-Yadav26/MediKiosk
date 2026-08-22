import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';

const HistoryPage = () => {
  const navigate = useNavigate();
  const { session, language, t } = useConsultation();
  const [questionData, setQuestionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answer, setAnswer] = useState('');
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [progress, setProgress] = useState(20);

  useEffect(() => {
    fetchNextQuestion();
  }, [language]);

  const fetchNextQuestion = async () => {
    setLoading(true);
    setAnswer('');
    setSelectedOptions([]);
    try {
      // Get current clinical history from backend
      const historyRes = await api.get(`/history/${session._id}`);
      const currentHistory = historyRes.data.data.clinicalHistory;
      
      // Get next question
      const qRes = await api.post('/ai/next-question', { currentHistory, language });
      setQuestionData(qRes.data.data);
      
      // Mock progress increment
      setProgress(p => Math.min(p + 15, 100));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (ans) => {
    const finalAnswer = Array.isArray(ans) ? ans.join(', ') : ans || answer;
    if (!finalAnswer.trim() && questionData.type !== 'options' && questionData.type !== 'scale') return;
    
    setLoading(true);
    try {
      // Get current history
      const historyRes = await api.get(`/history/${session._id}`);
      const currentHistory = historyRes.data.data.clinicalHistory;
      
      // Combine question and answer into a transcript
      const transcriptContext = `Question: ${questionData.question} \nAnswer: ${finalAnswer}`;
      
      // Extract
      const extractRes = await api.post('/ai/extract-history', {
        transcript: transcriptContext,
        currentHistory
      });
      
      const updatedHistory = extractRes.data.data;
      
      // Update session
      await api.post('/history/update', {
        sessionId: session._id,
        clinicalHistory: updatedHistory
      });
      
      // If the answer indicates no more information, move on
      if (finalAnswer.toLowerCase() === 'no' && questionData.question.includes('anything else')) {
        navigate('/documents');
      } else if (progress >= 80) {
        navigate('/documents');
      } else {
        fetchNextQuestion();
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">{t('analyzingHistory')}</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-12">
        <div className="flex justify-between text-xs font-bold tracking-widest uppercase text-[#222222] mb-3">
          <span>{t('history')}</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full bg-[#d3d0c9] rounded-full h-3">
          <div className="bg-[#222222] h-3 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
      
      <div className="bg-transparent border-2 border-[#222222] rounded-3xl p-10 mb-12 shadow-lg text-center">
        <h2 className="text-3xl md:text-5xl font-black text-[#222222] mb-12 uppercase tracking-tighter leading-tight">{questionData?.question}</h2>
        
        {questionData?.type === 'options' && (
          <div className="flex flex-col space-y-4">
            {questionData.options.map(opt => (
              <button
                key={opt}
                onClick={() => handleAnswer(opt)}
                className="w-full py-5 px-6 bg-transparent hover:bg-[#d3d0c9] border-2 border-[#222222] rounded-full text-[#222222] font-bold tracking-widest uppercase transition-colors"
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {questionData?.type === 'multi_options' && (
          <div className="space-y-5">
            <p className="text-sm font-bold tracking-widest uppercase text-[#737373]">{t('selectAllThatApply')}</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {questionData.options.map((opt) => {
                const selected = selectedOptions.includes(opt);
                return (
                  <button key={opt} type="button" onClick={() => setSelectedOptions((current) => selected ? current.filter((item) => item !== opt) : [...current, opt])} className={`py-5 px-5 border-2 rounded-2xl text-left font-bold transition-colors ${selected ? 'bg-[#222222] text-[#f4f2ef] border-[#222222]' : 'bg-transparent text-[#222222] border-[#222222] hover:bg-[#d3d0c9]'}`}>
                    <span className="inline-flex items-center gap-3"><span className={`w-5 h-5 rounded border-2 flex items-center justify-center ${selected ? 'border-[#f4f2ef]' : 'border-[#222222]'}`}>{selected && '✓'}</span>{opt}</span>
                  </button>
                );
              })}
            </div>
            <button onClick={() => handleAnswer(selectedOptions)} disabled={!selectedOptions.length} className="w-full bg-[#222222] hover:bg-[#000000] disabled:bg-[#a09e99] text-[#f4f2ef] font-bold py-5 px-6 rounded-full text-lg tracking-widest uppercase transition-all shadow-md">{t('submitAnswer')}</button>
          </div>
        )}
        
        {questionData?.type === 'scale' && (
          <div className="flex flex-wrap justify-center gap-3">
            {questionData.options.map(opt => (
              <button
                key={opt}
                onClick={() => handleAnswer(opt)}
                className="w-16 h-16 bg-transparent hover:bg-[#222222] hover:text-[#f4f2ef] text-[#222222] border-2 border-[#222222] rounded-full font-bold text-xl transition-colors flex items-center justify-center"
              >
                {opt}
              </button>
            ))}
          </div>
        )}
        
        {(!questionData?.type || questionData?.type === 'text') && (
          <div className="space-y-6">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder={t('typeAnswer')}
              rows={3}
              className="w-full border-2 border-[#d3d0c9] bg-transparent rounded-3xl p-6 focus:outline-none focus:border-[#222222] text-lg font-medium text-[#222222] placeholder-[#a09e99] transition-colors"
            />
            <button
              onClick={() => handleAnswer()}
              disabled={!answer.trim()}
              className="w-full bg-[#222222] hover:bg-[#000000] disabled:bg-[#a09e99] text-[#f4f2ef] font-bold py-5 px-6 rounded-full text-lg tracking-widest uppercase transition-all shadow-md"
            >
              {t('submitAnswer')}
            </button>
          </div>
        )}
      </div>

      <div className="flex justify-center mt-8">
        <button 
          onClick={() => navigate('/documents')}
          className="text-xs font-bold tracking-widest text-[#737373] hover:text-[#222222] uppercase transition-colors"
        >
          {t('skipDocuments')}
        </button>
      </div>
    </div>
  );
};

export default HistoryPage;
