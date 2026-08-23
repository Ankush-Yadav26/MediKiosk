import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Activity, AlertCircle, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const DoctorLoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass]  = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  // Clear any existing doctor session on login page load
  // This ensures Doctor Portal always shows login form (no auto-bypass)
  useEffect(() => {
    localStorage.removeItem('mk_doctor_token');
    localStorage.removeItem('mk_doctor_name');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/doctor-login', { email, password });
      const { token, name } = res.data.data;
      localStorage.setItem('mk_doctor_token', token);
      localStorage.setItem('mk_doctor_name', name || 'Doctor');
      navigate('/doctor');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ─── Full-Screen Clinic Background ─────────────────────────── */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/clinic_consult_bg.jpg')`, opacity: 0.38 }}
      />
      {/* Dark navy gradient wash — gives a "clinical authority" feel vs patient's lighter tone */}
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-gradient-to-br from-slate-900/15 via-blue-900/8 to-indigo-900/12 backdrop-blur-[0.5px]" />

      {/* ─── Centered Card ──────────────────────────────────────────── */}
      <div className="relative max-w-4xl w-full mx-auto animate-fade-in-up z-10 my-auto">
        {/* Ambient Glow Orbs */}
        <div className="absolute -top-12 -left-12 w-80 h-80 bg-slate-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />

        {/* Main Card */}
        <div className="relative z-10 bg-white/93 backdrop-blur-xl border border-white/90 rounded-[2.5rem] shadow-2xl shadow-slate-900/20 overflow-hidden grid md:grid-cols-2 min-h-[530px] md:min-h-[560px]">

          {/* Decorative rings */}
          <div className="absolute top-4 right-6 w-10 h-10 rounded-full border-4 border-slate-400/15 pointer-events-none" />
          <div className="absolute top-8 right-16 w-4 h-4 rounded-full border-2 border-blue-400/20 pointer-events-none" />
          <div className="absolute top-4 left-6 w-8 h-8 rounded-full border-4 border-indigo-400/10 pointer-events-none" />

          {/* ─── Left: Doctor Portal Branding ───────────────────────── */}
          <div className="p-8 md:p-10 flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#0f172a]/70 via-[#1e3a8a]/50 to-[#1d4ed8]/40 border-b md:border-b-0 md:border-r border-white/10">

            {/* Doctor portrait as full-panel background at low opacity */}
            <div
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{
                backgroundImage: `url('/doctor_portal_login.jpg')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center top',
                opacity: 0.45,
                mixBlendMode: 'normal'
              }}
            />
            {/* Dark blue gradient overlay to ensure text readability */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#0f172a]/55 via-[#1e3a8a]/40 to-[#1d4ed8]/30 pointer-events-none" />

            {/* Ambient glow orbs */}
            <div className="absolute -left-16 -top-16 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
            <div className="absolute -right-8 bottom-0 w-64 h-64 rounded-full bg-indigo-400/10 blur-3xl pointer-events-none" />

            {/* Top: Logo + Title */}
            <div className="relative z-10">
              <div className="flex items-center gap-2.5 mb-6">
                <Activity size={22} className="text-blue-400" strokeWidth={2.5} />
                <span className="text-lg font-black text-white tracking-tight">MediKiosk</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight mb-3">
                Doctor<br /><span className="text-blue-400">Portal</span>
              </h1>
              <p className="text-sm font-medium text-blue-200/80 leading-relaxed">
                Authorised clinical staff only.<br />Please sign in to access the dashboard.
              </p>
            </div>

            {/* Centre: Feature Pills */}
            <div className="relative z-10 flex flex-col gap-2 my-4">
              {[
                { icon: '🧠', text: 'AI Triage Queue' },
                { icon: '📋', text: 'Pre-filled Clinical Summaries' },
                { icon: '🚨', text: 'Red Flag Alerts' },
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-2.5 bg-white/10 border border-white/15 rounded-xl px-3.5 py-2.5 backdrop-blur-sm">
                  <span className="text-base">{f.icon}</span>
                  <span className="text-xs font-semibold text-blue-100">{f.text}</span>
                </div>
              ))}
            </div>

            {/* Bottom */}
            <div className="relative z-10 text-center">
              <span className="text-[10px] font-bold text-blue-300/60 uppercase tracking-widest">
                MediKiosk • Clinical Intelligence System
              </span>
            </div>
          </div>

          {/* ─── Right: Login Form ───────────────────────────────────── */}
          <div className="p-8 md:p-10 flex flex-col justify-between bg-white/96 backdrop-blur-md">
            <div>
              {/* Header */}
              <div className="text-center mb-7">
                <div className="inline-flex items-center gap-2 mb-1.5">
                  <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center shadow-sm">
                    <ShieldCheck size={17} strokeWidth={2} className="text-blue-400" />
                  </div>
                  <span className="text-xl font-black tracking-tight text-slate-900 uppercase">
                    Doctor Sign In
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                  Secured Clinical Access
                </p>
              </div>

              {/* Demo credentials hint */}
              <div className="bg-blue-50 border border-blue-200/80 rounded-2xl px-4 py-3 mb-5 text-xs text-blue-800">
                <p className="font-bold mb-1 flex items-center gap-1.5">
                  <span>💡</span> Demo Credentials
                </p>
                <p className="font-medium text-blue-600">dr.raghav.mehta@medikiosk.in</p>
                <p className="font-medium text-blue-600">Medikiosk@2026</p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 pl-1">
                    Doctor Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="dr.name@medikiosk.in"
                    className="w-full border-2 border-slate-200 bg-slate-50/60 rounded-xl py-3 px-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 shadow-sm transition-all"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 pl-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full border-2 rounded-xl py-3 pl-4 pr-11 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none shadow-sm transition-all ${
                        error ? 'border-red-500 bg-red-50/30' : 'border-slate-200 bg-slate-50/60 focus:bg-white focus:border-blue-600'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {error && (
                    <p className="mt-1.5 text-xs text-red-600 font-semibold pl-1 flex items-center gap-1">
                      <AlertCircle size={13} /> {error}
                    </p>
                  )}
                </div>

                {/* Submit */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-shimmer w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold py-3.5 rounded-full text-sm tracking-wider uppercase transition-all shadow-lg shadow-slate-900/20 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    {loading ? 'Signing in...' : 'Sign In to Dashboard'}
                  </button>
                </div>
              </form>
            </div>

            {/* Footer note */}
            <div className="mt-6 text-center">
              <p className="text-[11px] text-slate-400 font-medium">
                Session expires after 8 hours &nbsp;•&nbsp; Authorised clinical staff only
              </p>
              <button
                onClick={() => navigate('/')}
                className="mt-2 text-[11px] font-semibold text-slate-400 hover:text-blue-600 underline underline-offset-4 cursor-pointer transition-colors"
              >
                ← Back to Patient Portal
              </button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default DoctorLoginPage;
