import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';

const IdentificationPage = () => {
  const navigate = useNavigate();
  const { setPatient } = useConsultation();
  const [medikioskId, setMedikioskId] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoPatient, setDemoPatient] = useState(null);
  const [error, setError] = useState('');

  const handleContinue = async (guest = false) => {
    setLoading(true);
    setError('');
    try {
      let patient;
      if (medikioskId.trim() && !guest) {
        const res = await api.get(`/patients/${encodeURIComponent(medikioskId.trim())}`);
        patient = res.data.data;
      } else {
        const demoId = `MK-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
        const res = await api.post('/patients', {
          patientId: demoId,
          name: 'Guest Patient',
          age: 35,
          gender: 'Not Specified'
        });
        const { token, ...patientData } = res.data.data;
        if (token) localStorage.setItem('mk_token', token);
        patient = patientData;
      }
      setDemoPatient(patient);
      setPatient(patient);
      setTimeout(() => navigate('/consent'), 2000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'MediKiosk ID not found. Check the ID and try again.');
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <h2 className="text-4xl md:text-6xl font-black text-[#222222] mb-12 text-center tracking-tighter uppercase">Patient Identity</h2>
      
      {!demoPatient ? (
        <div className="w-full max-w-md space-y-8">
          <div>
              <label className="block text-sm font-bold tracking-widest text-[#222222] uppercase mb-4 pl-4">MediKiosk ID</label>
            <input 
              type="text" 
              value={medikioskId}
              onChange={(e) => setMedikioskId(e.target.value)}
              placeholder="MK-2026-ABC123" 
              className="w-full border-2 border-[#d3d0c9] bg-transparent rounded-full px-8 py-5 text-lg font-medium text-[#222222] placeholder-[#a09e99] focus:outline-none focus:border-[#222222] transition-colors"
            />
            {error && <p className="mt-3 px-4 text-sm font-medium text-amber-800">{error}</p>}
          </div>
          
          <div className="space-y-4 pt-4">
            <button 
              onClick={handleContinue}
              disabled={loading || !medikioskId}
              className="w-full bg-[#222222] hover:bg-[#000000] disabled:bg-[#a09e99] text-[#f4f2ef] font-bold py-5 px-6 rounded-full text-sm tracking-widest uppercase transition-all shadow-md"
            >
              {loading ? 'PROCESSING...' : 'CONTINUE'}
            </button>
            <button 
              onClick={() => handleContinue(true)}
              disabled={loading}
              className="w-full bg-transparent hover:bg-[#d3d0c9] border-2 border-[#222222] text-[#222222] font-bold py-5 px-6 rounded-full text-sm tracking-widest uppercase transition-all"
            >
              CONTINUE AS GUEST
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-md bg-[#e8e5df] border-2 border-[#222222] rounded-3xl p-10 text-center shadow-lg">
          <h3 className="text-2xl font-black text-[#222222] tracking-tight uppercase mb-6">Identity Confirmed</h3>
          <div className="text-sm font-medium text-[#222222] space-y-3 text-left bg-transparent">
            <p><span className="font-bold uppercase tracking-wide opacity-60">MediKiosk ID:</span> {demoPatient.patientId}</p>
            <p><span className="font-bold uppercase tracking-wide opacity-60">Status:</span> Demo Patient</p>
          </div>
          <p className="text-xs font-bold text-[#222222] mt-8 uppercase tracking-widest animate-pulse">Continuing automatically...</p>
        </div>
      )}
    </div>
  );
};

export default IdentificationPage;
