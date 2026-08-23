import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { UserRound, Activity, Stethoscope } from 'lucide-react';
import { useConsultation } from '../context/ConsultationContext';

const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { patient, setPatient, setSession, setConsent, setSummary } = useConsultation();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const isLoginPage = location.pathname === '/login';

  const handleLogout = () => {
    localStorage.removeItem('mk_token');
    localStorage.removeItem('mk_summary');
    setPatient(null);
    setSession(null);
    setConsent(false);
    setSummary(null);
    setProfileMenuOpen(false);
    navigate('/');
  };

  return (
    <div className={`min-h-screen flex flex-col items-center bg-[#f8fafc] ${isLoginPage ? 'h-screen overflow-hidden justify-between' : ''}`}>
      {/* Concise, Compact Header aligned with Main Content Width */}
      <header className="w-full bg-white/85 py-3 border-b border-slate-200/80 sticky top-0 z-40 backdrop-blur-md shrink-0">
        <div className="w-full max-w-7xl mx-auto px-5 md:px-10 flex justify-between items-center">
          {/* Clickable Brand Logo -> Navigates to / */}
          <div 
            onClick={() => navigate('/')} 
            className="flex items-center gap-2.5 cursor-pointer select-none group transition-all"
            title="Return to Welcome Page"
          >
            <Activity size={24} className="text-[#2563eb] group-hover:text-[#1d4ed8] transition-colors" strokeWidth={2.5} />
            <h1 className="text-xl font-black text-[#2563eb] tracking-tight group-hover:text-[#1d4ed8] transition-colors">
              MediKiosk
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Doctor Portal Button */}
            <button
              onClick={() => navigate('/doctor/login')}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 text-white hover:bg-slate-800 px-4 py-2 text-xs font-bold tracking-wider uppercase transition-all shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Activity size={14} className="text-blue-400" />
              <span>Doctor Portal</span>
            </button>

            {/* Patient Sign In / Profile */}
            {patient ? (
              <div className="relative">
                <button 
                  onClick={() => setProfileMenuOpen((open) => !open)} 
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide uppercase hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
                >
                  <UserRound size={14} className="text-blue-600" /> {patient.name?.split(' ')[0] || 'Profile'}
                </button>
                {profileMenuOpen && (
                  <div className="absolute right-0 top-full z-30 mt-2 w-44 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                    <button 
                      onClick={() => { setProfileMenuOpen(false); navigate('/dashboard'); }} 
                      className="w-full rounded-xl px-3 py-2 text-left text-xs font-bold tracking-wide hover:bg-slate-50 text-slate-700 cursor-pointer"
                    >
                      View Profile
                    </button>
                    <button 
                      onClick={handleLogout} 
                      className="w-full rounded-xl px-3 py-2 text-left text-xs font-bold tracking-wide text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-blue-600 bg-white text-blue-600 hover:bg-blue-50 px-4 py-1.5 text-xs font-bold tracking-wider uppercase transition-all shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <UserRound size={14} />
                <span>Patient Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className={`flex-1 w-full max-w-7xl flex flex-col ${isLoginPage ? 'justify-center py-2' : 'justify-start py-6 md:py-8'} px-5 md:px-10`}>
        <div className="w-full">
          <Outlet />
        </div>
      </main>

      {!isLoginPage && (
        <footer className="w-full py-6 border-t border-slate-200/60 shrink-0">
          <div className="w-full max-w-7xl mx-auto px-5 md:px-10 text-center text-xs font-bold tracking-wider uppercase text-slate-400 flex flex-col sm:flex-row items-center justify-center gap-3">
            <span>MediKiosk • Healthcare Intelligence System</span>
            <span className="hidden sm:inline">•</span>
            <button onClick={() => navigate('/doctor')} className="hover:text-blue-600 underline underline-offset-4 cursor-pointer">
              Doctor & Triage Portal
            </button>
          </div>
        </footer>
      )}
    </div>
  );
};

export default MainLayout;
