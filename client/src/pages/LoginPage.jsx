import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, LockKeyhole, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useConsultation } from '../context/ConsultationContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { setPatient } = useConsultation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { identifier, password });
      setPatient(response.data.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <button onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#737373] hover:text-[#222222] mb-10"><ArrowLeft size={16} /> Back home</button>
      <div className="mb-10">
        <p className="text-xs font-bold tracking-widest uppercase text-[#c65d3a] mb-3">Welcome back</p>
        <h2 className="text-5xl md:text-6xl font-black text-[#222222] tracking-tighter uppercase leading-none">Sign in<br />to continue.</h2>
      </div>
      <form onSubmit={handleSubmit} className="bg-[#f4f2ef] border-2 border-[#222222] rounded-[2rem] p-7 md:p-10 shadow-lg space-y-6">
        {error && <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-800">{error}</div>}
        <label className="block text-sm font-bold tracking-widest uppercase">MediKiosk ID or email
          <div className="relative mt-3"><UserRound size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#737373]" /><input required value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="MK-2026-ABC123 or you@email.com" className="w-full border-2 border-[#d3d0c9] rounded-full bg-transparent py-4 pl-13 pr-5 font-medium focus:outline-none focus:border-[#222222]" /></div>
        </label>
        <label className="block text-sm font-bold tracking-widest uppercase">Password
          <div className="relative mt-3"><LockKeyhole size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#737373]" /><input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" className="w-full border-2 border-[#d3d0c9] rounded-full bg-transparent py-4 pl-13 pr-5 font-medium focus:outline-none focus:border-[#222222]" /></div>
        </label>
        <button disabled={loading} className="w-full inline-flex items-center justify-center gap-3 bg-[#222222] hover:bg-black disabled:bg-[#a09e99] text-[#f4f2ef] font-bold py-5 rounded-full text-sm tracking-widest uppercase transition-all">{loading ? 'Signing in...' : 'Sign in'} <ArrowRight size={18} /></button>
        <p className="text-center text-sm font-medium text-[#737373]">New to MediKiosk? <button type="button" onClick={() => navigate('/signup')} className="font-bold text-[#222222] underline underline-offset-4">Create an account</button></p>
      </form>
    </div>
  );
};

export default LoginPage;
