import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useConsultation } from '../context/ConsultationContext';

const MainLayout = () => {
  const navigate = useNavigate();
  const { patient, setPatient, setSession, setConsent, setSummary } = useConsultation();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleLogout = () => {
    setPatient(null);
    setSession(null);
    setConsent(false);
    setSummary(null);
    setProfileMenuOpen(false);
    navigate('/');
  };
  return (
    <div className="min-h-screen flex flex-col items-center bg-bg">
      <header className="w-full bg-bg py-6 px-6 md:px-12 flex justify-between items-center border-b border-[#d3d0c9]">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-surface font-black text-xl">M</div>
          <h1 className="text-2xl font-black text-primary tracking-tighter uppercase">MediKiosk</h1>
        </div>
        {patient ? <div className="relative"><button onClick={() => setProfileMenuOpen((open) => !open)} className="inline-flex items-center gap-2 rounded-full border-2 border-primary px-4 py-2 text-xs font-bold tracking-widest uppercase"><UserRound size={16} /> {patient.name?.split(' ')[0] || 'Profile'}</button>{profileMenuOpen && <div className="absolute right-0 top-full z-20 mt-3 w-44 rounded-2xl border-2 border-primary bg-surface p-2 shadow-xl"><button onClick={() => { setProfileMenuOpen(false); navigate('/dashboard'); }} className="w-full rounded-xl px-3 py-3 text-left text-xs font-bold uppercase tracking-wide hover:bg-bg">View profile</button><button onClick={handleLogout} className="w-full rounded-xl px-3 py-3 text-left text-xs font-bold uppercase tracking-wide text-[#c65d3a] hover:bg-bg">Log out</button></div>}</div> : <div className="text-sm font-bold tracking-widest uppercase text-primary">Internal Prototype</div>}
      </header>
      <main className="flex-1 w-full max-w-6xl flex flex-col justify-start px-5 py-8 md:px-10 md:py-12">
        <div className="w-full">
          <Outlet />
        </div>
      </main>
      <footer className="w-full text-center py-8 text-xs font-bold tracking-widest uppercase text-[#737373]">
        Demo Application - Not for clinical use
      </footer>
    </div>
  );
};

export default MainLayout;
