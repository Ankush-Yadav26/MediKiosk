import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';
import {
  ArrowRight,
  HeartPulse,
  Mic,
  Activity,
  Sparkles,
  FileCheck2,
  Stethoscope,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  Star,
  Users
} from 'lucide-react';

const TYPEWRITER_PHRASES = [
  'you can rely on',
  'in under 90 seconds',
  'with AI-assisted triage',
  'built for fast OPD care'
];

const doctorAvatars = [
  {
    name: 'Dr. Sarah Jenkins',
    dept: 'General Physician',
    img: '/welcome_doctor_hero.jpg'
  },
  {
    name: 'Dr. Vikram Singh',
    dept: 'Internal Medicine',
    img: '/doctor_hero.jpg'
  },
  {
    name: 'Dr. Ananya Patel',
    dept: 'Cardiology Triage',
    img: '/doctor_waving.jpg'
  },
  {
    name: 'Dr. David O.',
    dept: 'Emergency Medicine',
    img: '/doctor_clay.jpg'
  }
];

const stepsData = [
  {
    step: '01',
    title: 'Voice & Touch Intake',
    subtitle: 'बोलो या छूकर बताओ',
    tag: 'Multilingual / Hinglish',
    icon: Mic,
    color: '#2563eb',
    summary: 'Speak naturally in Hindi, English, or Hinglish. Tap quick visual chips for common symptoms.',
    highlight: 'Zero typing required',
    preview: {
      type: 'voice',
      sample: '"3 din se tez bukhar hai aur gale me dard..."',
      action: 'Voice waveform analyzed & transcribed live'
    }
  },
  {
    step: '02',
    title: 'Adaptive Clinical Engine',
    subtitle: 'सटीक और जरूरी सवाल',
    tag: 'Completeness 0-100%',
    icon: Sparkles,
    color: '#f59e0b',
    summary: 'AI probes key clinical dimensions (duration, severity, radiation) to eliminate incomplete histories.',
    highlight: 'Targeted follow-ups only',
    preview: {
      type: 'completeness',
      score: 85,
      items: ['Duration: 3 Days ✓', 'Severity: 8/10 ✓', 'Associated: Cough, Chills ✓']
    }
  },
  {
    step: '03',
    title: 'Smart Document OCR',
    subtitle: 'पुरानी रिपोर्ट्स का विश्लेषण',
    tag: 'Prescriptions & Labs',
    icon: FileCheck2,
    color: '#0284c7',
    summary: 'Upload or snap prescriptions and lab reports. Automatically extracts medications, dosages, and lab trends.',
    highlight: 'Builds longitudinal timeline',
    preview: {
      type: 'doc',
      items: [
        { name: 'Metformin 500mg', detail: 'BD (Twice Daily) • 98% conf' },
        { name: 'HbA1c: 7.4%', detail: 'Lab Report • 2025 Timeline' }
      ]
    }
  },
  {
    step: '04',
    title: 'Doctor Handoff & Triage',
    subtitle: 'डॉक्टर के लिए संपूर्ण सारांश',
    tag: 'Evidence-Linked',
    icon: Stethoscope,
    color: '#16a34a',
    summary: 'Physician receives a structured 1-screen summary with 1-click source verification and urgent red-flag alerts.',
    highlight: 'Saves ~70% OPD time',
    preview: {
      type: 'doctor',
      flag: 'Triage Alert: Cardiac/Respiratory rule check verified',
      status: 'Physician Review Ready (2 Min)'
    }
  }
];

const WelcomePage = () => {
  const navigate = useNavigate();
  const { patient } = useConsultation();
  const [activeStep, setActiveStep] = useState(0);
  const [hoverDoctors, setHoverDoctors] = useState(false);
  const [hoverClients, setHoverClients] = useState(false);

  // ── Smooth Humanized Typewriter State ─────────────────────────────
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Smooth Number Counter on Load ────────────────────────────────
  const [clientCount, setClientCount] = useState(0);

  useEffect(() => {
    // Client count-up animation on page load
    let start = 0;
    const end = 3500;
    const duration = 1600;
    const stepTime = 25;
    const increment = Math.ceil(end / (duration / stepTime));

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setClientCount(end);
        clearInterval(timer);
      } else {
        setClientCount(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fullPhrase = TYPEWRITER_PHRASES[phraseIndex];
    let typingSpeed = isDeleting ? 38 : 75;

    if (!isDeleting && currentText === fullPhrase) {
      // Pause before backspacing
      typingSpeed = 2200;
    }

    const handleTyping = setTimeout(() => {
      if (!isDeleting) {
        if (currentText !== fullPhrase) {
          setCurrentText(fullPhrase.slice(0, currentText.length + 1));
        } else {
          setIsDeleting(true);
        }
      } else {
        if (currentText !== '') {
          setCurrentText(fullPhrase.slice(0, currentText.length - 1));
        } else {
          setIsDeleting(false);
          setPhraseIndex((prev) => (prev + 1) % TYPEWRITER_PHRASES.length);
        }
      }
    }, typingSpeed);

    return () => clearTimeout(handleTyping);
  }, [currentText, isDeleting, phraseIndex]);

  const activeStepData = stepsData[activeStep];

  const handleStartConsultation = () => {
    navigate(patient ? '/consent' : '/login');
  };

  const handleAboutUs = () => {
    const el = document.getElementById('consultation-engine');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-110px)] flex flex-col justify-between overflow-hidden">
      {/* ─── Ambient Hospital Background Texture Blended Softly ────── */}
      <div 
        className="absolute inset-0 pointer-events-none z-0 opacity-[0.07] bg-cover bg-center mix-blend-multiply transition-opacity duration-1000"
        style={{ backgroundImage: `url('/hospital_bg_ambient.jpg')` }}
      />

      {/* ─── Soft Ambient Lighting Blur Orbs ───────────────────────── */}
      <div className="absolute top-10 right-1/4 w-[450px] h-[450px] bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-6 w-[400px] h-[400px] bg-indigo-300/12 rounded-full blur-3xl pointer-events-none" />

      {/* ─── Main Hero Section (Matches Reference Image) ──────────── */}
      <div className="relative z-10 pt-4 md:pt-8 pb-12 grid lg:grid-cols-12 gap-10 lg:gap-6 items-center">
        
        {/* Left Column: Heading & CTA with Staggered Entrance Animations (Cols 1-7) */}
        <div className="lg:col-span-7 flex flex-col items-start pr-0 lg:pr-6 space-y-6">
          
          {/* Tagline Badge */}
          <div 
            className="animate-fade-in-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/80 text-blue-700 text-xs font-bold tracking-wide shadow-sm backdrop-blur-sm hover:scale-[1.03] transition-all cursor-default"
            style={{ animationDelay: '0.1s' }}
          >
            <Stethoscope size={15} className="text-blue-600 animate-pulse" />
            <span>Your Health Our Priority</span>
          </div>

          {/* Main Headline with Dynamic Smooth Typewriter */}
          <div 
            className="animate-fade-in-up space-y-1"
            style={{ animationDelay: '0.2s' }}
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] max-w-xl">
              Expert medical care <br />
              <span className="text-[#2563eb] inline-block min-h-[1.2em]">
                {currentText}
                <span className="typing-cursor" />
              </span>
            </h1>
          </div>

          {/* Subtitle Description */}
          <p 
            className="animate-fade-in-up text-slate-600 text-base md:text-lg font-medium leading-relaxed max-w-lg"
            style={{ animationDelay: '0.35s' }}
          >
            Experience healthcare you can trust. Our intelligent clinical triage structures 
            your symptoms and prescriptions into a doctor-ready brief in under 90 seconds.
          </p>

          {/* Primary & Secondary Action Buttons */}
          <div 
            className="animate-fade-in-up flex flex-wrap items-center gap-4 pt-1"
            style={{ animationDelay: '0.5s' }}
          >
            <button
              onClick={handleStartConsultation}
              className="btn-shimmer inline-flex items-center justify-center gap-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold py-3.5 px-8 rounded-full text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer group"
            >
              <span>{patient ? 'Start Consultation' : 'Book A Consultation'}</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={handleAboutUs}
              className="btn-shimmer inline-flex items-center justify-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-bold py-3.5 px-8 rounded-full text-sm shadow-md shadow-blue-500/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
            >
              <span>About Us</span>
            </button>
          </div>

          {/* Google Reviews / Social Proof Strip */}
          <div 
            className="animate-fade-in-up pt-4 flex items-center gap-3 text-xs md:text-sm font-semibold text-slate-700"
            style={{ animationDelay: '0.65s' }}
          >
            <span className="text-slate-900 font-bold">Google Rating <span className="text-amber-500 font-black">5.0</span></span>
            <div className="flex items-center text-amber-400 gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill="#f59e0b" className="text-amber-500" />
              ))}
            </div>
            <span className="text-slate-500 font-medium hidden sm:inline">• Based On 500+ Hospital Reviews</span>
          </div>

        </div>

        {/* Right Column: Hero Doctor Image + Dynamic Floating Cards (Cols 8-12) */}
        <div 
          className="animate-fade-in-right lg:col-span-5 relative flex items-center justify-center min-h-[460px] select-none"
          style={{ animationDelay: '0.3s' }}
        >
          
          {/* Circular Ripple Radar Background Rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[360px] h-[360px] md:w-[420px] md:h-[420px] rounded-full border-[18px] md:border-[24px] border-blue-200/40 animate-radar" />
            <div className="absolute w-[270px] h-[270px] md:w-[320px] md:h-[320px] rounded-full border-[14px] border-blue-300/30" />
            <div className="absolute w-[180px] h-[180px] md:w-[220px] md:h-[220px] rounded-full border-[10px] border-blue-400/20" />
          </div>

          {/* Central Hero Doctor Portrait */}
          <div className="relative z-10 w-[300px] sm:w-[340px] md:w-[380px] aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white/90 bg-gradient-to-b from-blue-50/50 to-white/90 transition-transform duration-500 hover:scale-[1.01]">
            <img
              src="/welcome_doctor_hero.jpg"
              alt="MediKiosk Lead Physician"
              className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700 ease-out"
            />
            {/* Soft gradient fade at base */}
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-900/15 to-transparent pointer-events-none" />
          </div>

          {/* ─── DYNAMIC FLOATING CARD 1: Talk to our 48+ Doctors ──── */}
          <div
            onMouseEnter={() => setHoverDoctors(true)}
            onMouseLeave={() => setHoverDoctors(false)}
            className="absolute -left-4 sm:-left-8 top-1/4 z-20 glass-card glass-card-hover rounded-2xl p-3.5 transition-all duration-500 cursor-pointer animate-float-slow group shadow-lg"
            style={{ maxWidth: '240px' }}
          >
            {/* Doctor Avatar Overlapping Group with Hover Fan-Out */}
            <div className="flex items-center -space-x-2.5 mb-2 overflow-visible py-0.5">
              {doctorAvatars.map((doc, idx) => (
                <div
                  key={idx}
                  className={`relative w-9 h-9 rounded-full border-2 border-white overflow-hidden shadow-sm transition-all duration-300 ${
                    hoverDoctors ? 'scale-110 -translate-y-1 mx-0.5' : ''
                  }`}
                  style={{ transitionDelay: `${idx * 40}ms` }}
                  title={`${doc.name} • ${doc.dept}`}
                >
                  <img
                    src={doc.img}
                    alt={doc.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
              <div className="w-9 h-9 rounded-full bg-blue-600 text-white text-[11px] font-black flex items-center justify-center border-2 border-white shadow-sm">
                +44
              </div>
            </div>

            {/* Label with micro wave icon */}
            <div className="flex items-center justify-between gap-1">
              <p className="text-xs font-bold text-slate-800 tracking-tight">
                Talk to our 48+ Doctors
              </p>
              <span className="animate-wave text-sm" role="img" aria-label="Waving hand">👋</span>
            </div>

            {/* Hover Tooltip Reveal with Live OPD Status */}
            <div className={`overflow-hidden transition-all duration-400 ease-out ${hoverDoctors ? 'max-h-20 pt-2 opacity-100' : 'max-h-0 opacity-0'}`}>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-1 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>18 OPD Specialists Active</span>
              </div>
            </div>
          </div>

          {/* ─── DYNAMIC FLOATING CARD 2: 3,500+ satisfied clients ─── */}
          <div
            onMouseEnter={() => setHoverClients(true)}
            onMouseLeave={() => setHoverClients(false)}
            className="absolute -right-2 sm:-right-6 bottom-8 z-20 glass-card glass-card-hover rounded-2xl py-3 px-4 flex items-center gap-3 transition-all duration-500 cursor-pointer animate-float-delayed shadow-lg"
          >
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/30 group-hover:scale-110 transition-transform">
              <Users size={20} className="text-white" />
            </div>

            <div>
              <div className="flex items-center gap-1">
                <span className="text-base font-extrabold text-slate-900 tracking-tight">
                  {clientCount.toLocaleString()} +
                </span>
                <Sparkles size={13} className="text-amber-500 animate-pulse" />
              </div>
              <p className="text-xs text-slate-500 font-medium">satisfied patients</p>
              
              {hoverClients && (
                <p className="text-[10px] text-blue-600 font-bold tracking-tight animate-fade-in-up">
                  ★ 99.4% Diagnostic Speed
                </p>
              )}
            </div>
          </div>

          {/* Subtle Decorative Flow Ribbon / Signature Marker */}
          <div className="absolute -bottom-6 right-8 hidden sm:flex items-center gap-2 text-slate-400 opacity-75 pointer-events-none">
            <svg width="40" height="20" viewBox="0 0 50 25" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M2 12C12 2 24 22 36 12C42 7 46 15 48 18" strokeLinecap="round" />
            </svg>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Fast Triage</span>
          </div>

        </div>

      </div>

      {/* ─── 4-Step Consultation Accelerator Engine (Preserved & Enhanced) ─── */}
      <div id="consultation-engine" className="relative z-10 my-8 pt-8 border-t border-slate-200/80">
        
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-full px-4 py-1.5 text-xs font-bold tracking-widest uppercase mb-4 shadow-sm">
            <Zap size={14} className="text-blue-600" /> 4-Step Consultation Accelerator
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-3">
            Make Consultations Faster & Efficient
          </h2>
          <p className="text-slate-600 text-sm md:text-base font-medium">
            How MediKiosk transforms overcrowded OPD waiting rooms into structured, physician-ready workflows.
          </p>
        </div>

        {/* 4 Interactive Clickable Step Cards with Hover Lift */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stepsData.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeStep === idx;
            return (
              <div
                key={item.step}
                onClick={() => setActiveStep(idx)}
                className={`cursor-pointer rounded-2xl p-5 border-2 transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xl scale-[1.02]'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-blue-500/60 hover:-translate-y-1 hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-black tracking-widest px-2.5 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                    }`}>
                      STEP {item.step}
                    </span>
                    <Icon size={20} style={{ color: isActive ? '#60a5fa' : item.color }} />
                  </div>

                  <h3 className="font-bold text-base tracking-tight mb-1 leading-snug">
                    {item.title}
                  </h3>
                  <p className={`text-xs font-semibold mb-2.5 ${isActive ? 'text-blue-300' : 'text-blue-600'}`}>
                    {item.subtitle}
                  </p>
                  <p className={`text-xs leading-relaxed font-medium ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                    {item.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-dashed border-slate-300/40 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                  <span className={isActive ? 'text-blue-300' : 'text-slate-700'}>{item.highlight}</span>
                  {isActive && <CheckCircle2 size={14} className="text-blue-400" />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Dynamic Simulation Card */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
              <activeStepData.icon size={16} /> Live Simulation • Step {activeStepData.step}: {activeStepData.title}
            </div>
            <p className="text-base md:text-lg font-bold text-white leading-snug">
              {activeStepData.summary}
            </p>
            <p className="text-xs text-slate-400 font-medium">
              Mode: <span className="text-white font-bold">{activeStepData.tag}</span> • Advantage: <span className="text-blue-300 font-bold">{activeStepData.highlight}</span>
            </p>
          </div>

          <div className="w-full md:w-auto bg-white/10 border border-white/20 rounded-2xl p-5 min-w-[280px] backdrop-blur-md">
            {activeStep === 0 && (
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-blue-300 font-bold uppercase">
                  <Volume2 size={15} className="animate-pulse" /> Voice Waveform Active
                </div>
                <div className="bg-black/40 p-3 rounded-xl italic font-mono text-slate-200 text-[11px]">
                  {activeStepData.preview.sample}
                </div>
                <p className="text-[10px] text-slate-400 font-semibold">{activeStepData.preview.action}</p>
              </div>
            )}

            {activeStep === 1 && (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-blue-300">Completeness Engine</span>
                  <span className="text-emerald-400 font-mono text-sm">{activeStepData.preview.score}%</span>
                </div>
                <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-400 h-2 rounded-full w-[85%]" />
                </div>
                <div className="space-y-1 text-[11px] text-slate-300 pt-1">
                  {activeStepData.preview.items.map((i, idx) => (
                    <div key={idx} className="flex items-center gap-1">✓ {i}</div>
                  ))}
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="space-y-2 text-xs">
                <div className="text-blue-300 font-bold uppercase">Extracted Clinical Data</div>
                <div className="space-y-1.5">
                  {activeStepData.preview.items.map((item, idx) => (
                    <div key={idx} className="bg-black/40 p-2 rounded-lg">
                      <p className="font-bold text-white">{item.name}</p>
                      <p className="text-[10px] text-slate-400">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="space-y-3 text-xs">
                <div className="bg-red-500/20 border border-red-500/40 p-2.5 rounded-xl flex items-center gap-2 text-red-300">
                  <AlertTriangle size={16} className="text-red-400 shrink-0" />
                  <span className="text-[11px] font-bold leading-tight">{activeStepData.preview.flag}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-emerald-400 font-bold bg-emerald-500/10 p-2 rounded-lg">
                  <span>{activeStepData.preview.status}</span>
                  <CheckCircle2 size={14} />
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* ─── Footer Action Ribbon ─────────────────────────────────── */}
      <div className="relative z-10 pt-6 pb-2 border-t border-slate-200 flex flex-wrap gap-4 items-center justify-between">
        <button
          onClick={() => navigate('/identification')}
          className="text-xs font-bold tracking-wider text-slate-700 hover:text-blue-600 uppercase transition-colors cursor-pointer"
        >
          {patient ? 'Quick Guest Intake' : 'Continue as Guest Kiosk'}
        </button>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/demo')}
            className="text-xs font-bold tracking-wider text-slate-500 hover:text-slate-900 uppercase transition-colors cursor-pointer"
          >
            Launch Demo Scenarios
          </button>
          <span className="text-slate-300">•</span>
          <button
            onClick={() => navigate('/doctor')}
            className="text-xs font-bold tracking-wider text-blue-600 hover:text-blue-800 uppercase transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Activity size={14} />
            <span>Doctor / Triage Portal</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

    </div>
  );
};

export default WelcomePage;
