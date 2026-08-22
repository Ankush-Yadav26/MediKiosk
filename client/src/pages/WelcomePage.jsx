import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';
import { ArrowRight, ClipboardList, FileText, HeartPulse, LockKeyhole, Mic, UserRoundPlus } from 'lucide-react';

const WelcomePage = () => {
  const navigate = useNavigate();
  const { patient } = useConsultation();

  const handleStart = () => {
    navigate('/identification');
  };

  return (
    <div className="pt-4 md:pt-10">
      <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-20 items-center">
        <div>
          <div className="inline-flex items-center gap-2 border border-[#222222] rounded-full px-4 py-2 text-xs font-bold tracking-widest uppercase mb-8">
            <HeartPulse size={15} /> Care, made clearer
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-[#222222] mb-6 tracking-tighter uppercase leading-[0.88]">
            Your health.<br /><span className="text-[#c65d3a]">One simple start.</span>
          </h1>
          <p className="text-[#222222] text-lg md:text-xl font-medium mb-10 max-w-xl leading-relaxed">
            MediKiosk helps you share symptoms, records, and context before you meet your doctor.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={() => navigate(patient ? '/consent' : '/signup')} className="inline-flex items-center justify-center gap-3 bg-[#222222] hover:bg-[#000000] text-[#f4f2ef] font-bold py-4 px-7 rounded-full text-sm tracking-widest uppercase transition-all shadow-lg">
              {patient ? 'Start consultation' : 'Create your ID'} <ArrowRight size={18} />
            </button>
            <button onClick={() => navigate(patient ? '/dashboard' : '/login')} className="inline-flex items-center justify-center gap-3 border-2 border-[#222222] hover:bg-[#d3d0c9] text-[#222222] font-bold py-4 px-7 rounded-full text-sm tracking-widest uppercase transition-all">
              {patient ? 'View profile' : 'Sign in'}
            </button>
          </div>
        </div>
        <div className="relative bg-[#222222] text-[#f4f2ef] rounded-[2rem] p-8 md:p-10 min-h-[360px] flex flex-col justify-between overflow-hidden shadow-xl">
          <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full border-[24px] border-[#c65d3a] opacity-90" />
          <div className="relative flex justify-between items-start">
            <span className="text-xs font-bold tracking-widest uppercase opacity-60">MediKiosk / 01</span>
            <HeartPulse size={28} className="text-[#f2b544]" />
          </div>
          <div className="relative">
            <p className="text-sm uppercase tracking-widest opacity-60 mb-3">A calmer consultation begins here</p>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-none">Listen first.<br />Care better.</h2>
          </div>
          <div className="relative grid grid-cols-3 gap-3 text-xs font-bold uppercase tracking-wide">
            <span className="border-t border-white/30 pt-3"><Mic size={16} className="mb-2 text-[#f2b544]" /> Voice intake</span>
            <span className="border-t border-white/30 pt-3"><LockKeyhole size={16} className="mb-2 text-[#f2b544]" /> Private</span>
            <span className="border-t border-white/30 pt-3"><UserRoundPlus size={16} className="mb-2 text-[#f2b544]" /> Your ID</span>
          </div>
        </div>
      </div>
      
      <div className="mt-14 grid md:grid-cols-4 border-y border-[#d3d0c9] divide-y md:divide-y-0 md:divide-x divide-[#d3d0c9]">
        <div className="px-4 py-5 md:px-6">
          <Mic size={20} className="text-[#c65d3a] mb-3" />
          <h3 className="font-black uppercase tracking-wide text-sm mb-1">Speak naturally</h3>
          <p className="text-sm text-[#737373] leading-relaxed">Voice intake captures your complaint quickly.</p>
        </div>
        <div className="px-4 py-5 md:px-6">
          <ClipboardList size={20} className="text-[#c65d3a] mb-3" />
          <h3 className="font-black uppercase tracking-wide text-sm mb-1">Guided history</h3>
          <p className="text-sm text-[#737373] leading-relaxed">Adaptive questions fill the important gaps.</p>
        </div>
        <div className="px-4 py-5 md:px-6">
          <FileText size={20} className="text-[#c65d3a] mb-3" />
          <h3 className="font-black uppercase tracking-wide text-sm mb-1">Bring records</h3>
          <p className="text-sm text-[#737373] leading-relaxed">Upload reports for structured extraction.</p>
        </div>
        <div className="px-4 py-5 md:px-6">
          <HeartPulse size={20} className="text-[#c65d3a] mb-3" />
          <h3 className="font-black uppercase tracking-wide text-sm mb-1">Doctor-ready</h3>
          <p className="text-sm text-[#737373] leading-relaxed">A clear summary reaches your care team.</p>
        </div>
      </div>

      <div className="pt-6 border-t border-[#d3d0c9] flex flex-wrap gap-5 items-center justify-between">
        <button onClick={handleStart} className="text-xs font-bold tracking-widest text-[#222222] hover:text-[#c65d3a] uppercase">
          {patient ? 'Use guest consultation' : 'Continue as guest'}
        </button>
         <button onClick={() => navigate('/demo')} className="text-xs font-bold tracking-widest text-[#737373] hover:text-[#222222] uppercase">
           Enter Demo Mode
         </button>
      </div>
    </div>
  );
};

export default WelcomePage;
