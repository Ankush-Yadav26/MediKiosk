import React, { useState } from 'react';
import { Eye, EyeOff, Activity, AlertCircle, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useConsultation } from '../context/ConsultationContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { setPatient } = useConsultation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { identifier, password });
      const { token, ...patientData } = response.data.data;
      if (token) localStorage.setItem('mk_token', token);
      setPatient(patientData);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'The username or password is incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ─── PURE FULL-SCREEN EDGE-TO-EDGE VIEWPORT BACKGROUND ────── */}
      <div 
        className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700"
        style={{ 
          backgroundImage: `url('/clinic_consult_bg.jpg')`,
          opacity: 0.40
        }}
      />
      {/* Soft ambient gradient wash overlay across full screen */}
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-gradient-to-br from-blue-900/10 via-white/10 to-indigo-900/15 backdrop-blur-[0.5px]" />

      {/* Main Content Container with Staggered Entrance */}
      <div className="relative max-w-4xl w-full mx-auto animate-fade-in-up z-10 my-auto">
        {/* ─── Ambient Glow Blur Orbs ─────────────────────────────── */}
        <div className="absolute -top-12 -left-12 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-80 h-80 bg-indigo-300/25 rounded-full blur-3xl pointer-events-none" />

        {/* Main Reference Card Container with Increased Height */}
        <div className="relative z-10 bg-white/92 backdrop-blur-xl border border-white/90 rounded-[2.5rem] shadow-2xl shadow-blue-950/20 overflow-hidden grid md:grid-cols-2 min-h-[510px] md:min-h-[550px]">
          
          {/* Decorative Floating Circle Rings (Healthcare Blue & Soft Lavender) */}
          <div className="absolute top-4 right-6 w-10 h-10 rounded-full border-4 border-blue-500/20 pointer-events-none" />
          <div className="absolute top-8 right-16 w-4 h-4 rounded-full border-2 border-indigo-400/30 pointer-events-none" />
          <div className="absolute top-4 left-6 w-8 h-8 rounded-full border-4 border-blue-400/15 pointer-events-none" />

          {/* ─── Left Column: Greeting & Cute Doctor Character ──────── */}
          <div className="p-8 md:p-10 flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#eff6ff] via-[#f8fafc] to-[#ede9fe]/50 border-b md:border-b-0 md:border-r border-slate-200/80">
            {/* Organic Background Ambient Glow */}
            <div className="absolute -left-12 -top-12 w-64 h-64 rounded-full bg-white/80 blur-2xl pointer-events-none" />
            <div className="absolute -left-16 bottom-0 w-80 h-80 rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />

            {/* Heading */}
            <div className="relative z-10 pt-1">
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-none mb-2">
                HELLO <span className="text-[#2563eb]">!</span>
              </h1>
              <p className="text-sm font-medium text-slate-500 leading-relaxed">
                Please enter your details<br />to continue
              </p>
            </div>

            {/* Cute Friendly Doctor Illustration Gesturing to Form (Increased Size) */}
            <div className="relative z-10 flex justify-center items-center my-3">
              <div className="relative w-52 h-52 md:w-60 md:h-60 rounded-3xl overflow-hidden shadow-xl border-2 border-white/90 bg-white/70 backdrop-blur-sm">
                <img
                  src="/doctor_login_cute.jpg"
                  alt="Friendly Doctor"
                  className="w-full h-full object-cover object-center scale-105 transition-transform hover:scale-110 duration-700 ease-out"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.classList.add('bg-blue-600', 'flex', 'items-center', 'justify-center');
                  }}
                />
              </div>
            </div>

            <div className="relative z-10 text-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                MediKiosk • Clinical Intake
              </span>
            </div>
          </div>

          {/* ─── Right Column: Login Form (Spacious Height) ─────────── */}
          <div className="p-8 md:p-10 flex flex-col justify-between bg-white/95 backdrop-blur-md">
            <div>
              {/* Hospital / Logo Header */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-sm shadow-sm">
                    <Activity size={18} strokeWidth={2.5} className="text-white" />
                  </div>
                  <span className="text-xl font-black tracking-tight text-slate-900 uppercase">
                    MediKiosk <span className="text-blue-600 font-bold lowercase text-base">hospital</span>
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Patient Consultation Access
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Username / E-mail Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 pl-1">
                    Username or E-mail
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="MK-2026-ABC123 or you@email.com"
                    className="w-full border-2 border-slate-200 bg-slate-50/60 rounded-xl py-3 px-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 shadow-sm transition-all"
                  />
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 pl-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full border-2 rounded-xl py-3 pl-4 pr-11 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none shadow-sm transition-all ${
                        error ? 'border-red-500 bg-red-50/30' : 'border-slate-200 bg-slate-50/60 focus:bg-white focus:border-blue-600'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {/* Error message */}
                  {error && (
                    <p className="mt-1.5 text-xs text-red-600 font-semibold pl-1 flex items-center gap-1">
                      <AlertCircle size={13} /> {error}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-shimmer w-full bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white font-bold py-3.5 rounded-full text-sm tracking-wider uppercase transition-all shadow-lg shadow-blue-600/25 hover:shadow-blue-600/35 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    {loading ? 'Logging in...' : 'Log in'}
                  </button>
                </div>
              </form>
            </div>

            {/* Bottom Reference Links */}
            <div className="mt-6 space-y-2 text-center text-xs font-medium">
              <div>
                <button
                  type="button"
                  onClick={() => navigate('/identification')}
                  className="text-slate-500 hover:text-blue-600 underline underline-offset-4 cursor-pointer transition-colors"
                >
                  Continue as Guest Patient?
                </button>
              </div>
              <div>
                <span className="text-slate-500">Do Not Have Account? </span>
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="font-bold text-blue-600 hover:text-blue-800 hover:underline underline-offset-4 cursor-pointer transition-colors"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default LoginPage;
