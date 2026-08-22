import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useConsultation } from '../context/ConsultationContext';

const DemoPage = () => {
  const navigate = useNavigate();
  const { setPatient, setLanguage } = useConsultation();
  const [loading, setLoading] = useState(false);

  const scenarios = [
    { id: '1', title: 'Fever', age: 52, cc: 'Mujhe teen din se bukhar hai aur khansi bhi hai.', flag: false },
    { id: '2', title: 'Chest Pain', age: 61, cc: 'Severe chest pain since morning, pain going to left arm, sweating and difficulty breathing.', flag: true },
    { id: '3', title: 'Diabetes Follow-up', age: 56, cc: 'I am here for my regular diabetes checkup.', flag: false }
  ];

  const startDemo = async (scenario) => {
    setLoading(true);
    try {
      const demoId = `MK-2026-00${scenario.id}`;
      // Ensure patient exists
      const pRes = await api.post('/patients', {
        patientId: demoId,
        name: `Demo Patient ${scenario.id}`,
        age: scenario.age,
        gender: 'Male',
      });
      
      setPatient(pRes.data.data);
      setLanguage('English');
      
      // Auto consent
      await api.post('/consent', { patientId: demoId, status: 'given' });
      
      navigate('/complaint');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg mb-8 text-center font-medium">
        DEMO MODE — NOT A REAL PATIENT
      </div>
      
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Select Demo Scenario</h2>
      
      <div className="space-y-4 mb-8">
        {scenarios.map(s => (
          <div key={s.id} className="border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer" onClick={() => startDemo(s)}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{s.title}</h3>
                <p className="text-sm text-gray-500 mt-1">Age: {s.age}</p>
                <p className="text-sm text-gray-700 mt-2 bg-gray-50 p-2 rounded italic">"{s.cc}"</p>
              </div>
              {s.flag && <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded">Red Flag Demo</span>}
            </div>
            <button className="mt-4 w-full bg-gray-100 text-gray-800 font-medium py-2 rounded-lg hover:bg-gray-200">
              Start Demo
            </button>
          </div>
        ))}
      </div>
      
      <div className="flex justify-center space-x-4 border-t border-gray-100 pt-6">
        <button onClick={() => navigate('/doctor')} className="text-blue-600 font-medium hover:underline">
          Go to Doctor Dashboard
        </button>
        <span className="text-gray-300">|</span>
        <button onClick={() => navigate('/')} className="text-gray-500 font-medium hover:underline">
          Back to Welcome
        </button>
      </div>
    </div>
  );
};

export default DemoPage;
