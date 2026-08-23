import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity, LogOut, AlertTriangle, CheckCircle2, Clock, Users
} from 'lucide-react';
import api from '../services/api';

const DoctorLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeView = searchParams.get('view') || 'pending';

  const doctorName = localStorage.getItem('mk_doctor_name') || 'Doctor';
  const [profile, setProfile] = useState(null);
  const displayName = profile?.name || doctorName;

  useEffect(() => {
    api.get('/doctor/profile')
      .then(res => setProfile(res.data.data))
      .catch(() => {});
  }, []);

  const stats = profile?.stats;
  const handleLogout = () => {
    localStorage.removeItem('mk_doctor_token');
    localStorage.removeItem('mk_doctor_name');
    navigate('/doctor/login');
  };

  const setView = (view) => {
    setSearchParams({ view });
  };

  const navItems = [
    {
      key: 'pending',
      label: 'Pending Patients',
      icon: <Clock size={16} />,
      count: stats?.pendingNormal ?? null,
      activeClass: 'bg-blue-600 text-white shadow-lg shadow-blue-600/20',
      inactiveClass: 'text-slate-500 hover:bg-slate-100 hover:text-slate-900',
      badgeClass: 'bg-blue-100 text-blue-700',
      activeBadge: 'bg-white/25 text-white'
    },
    {
      key: 'redflag',
      label: 'Red Flag Patients',
      icon: <AlertTriangle size={16} />,
      count: stats?.pendingRedFlag ?? null,
      activeClass: 'bg-red-600 text-white shadow-lg shadow-red-600/20',
      inactiveClass: 'text-slate-500 hover:bg-red-50 hover:text-red-700',
      badgeClass: 'bg-red-100 text-red-700',
      activeBadge: 'bg-white/25 text-white'
    },
    {
      key: 'completed',
      label: 'Completed',
      icon: <CheckCircle2 size={16} />,
      count: stats?.completedToday ?? null,
      activeClass: 'bg-green-600 text-white shadow-lg shadow-green-600/20',
      inactiveClass: 'text-slate-500 hover:bg-green-50 hover:text-green-700',
      badgeClass: 'bg-green-100 text-green-700',
      activeBadge: 'bg-white/25 text-white'
    }
  ];

  return (
    <div className="min-h-screen flex bg-[#f8fafc]">

      {/* ─── Fixed Sidebar ─────────────────────────────────────────── */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-200 hidden md:flex flex-col z-30 shadow-sm">

        {/* Logo — same as homepage */}
        <div className="px-5 py-5 border-b border-slate-100">
          <div
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={() => navigate('/')}
          >
            <Activity size={22} className="text-[#2563eb]" strokeWidth={2.5} />
            <span className="text-xl font-black text-[#2563eb] tracking-tight">MediKiosk</span>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1 pl-0.5">
            Clinical Dashboard
          </p>
        </div>

        {/* Queue Filter Buttons */}
        <nav className="flex-1 px-4 py-5 space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2 mb-3">
            Patient Queues
          </p>

          {navItems.map(item => {
            const isActive = activeView === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setView(item.key)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive ? item.activeClass : item.inactiveClass
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.count !== null && (
                  <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                    isActive ? item.activeBadge : item.badgeClass
                  }`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Doctor info + Logout */}
        <div className="px-4 py-4 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{displayName}</p>
              <p className="text-[10px] text-slate-400 font-medium">Authorised Clinical Staff</p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* ─── Main Content (offset for fixed sidebar) ───────────────── */}
      <div className="flex-1 flex flex-col min-h-screen md:ml-64">

        {/* Fixed Top Navbar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            {/* Mobile logo */}
            <div className="flex items-center gap-2 md:hidden">
              <Activity size={20} className="text-[#2563eb]" strokeWidth={2.5} />
              <span className="text-base font-black text-[#2563eb]">MediKiosk</span>
            </div>
            {/* Breadcrumb on desktop */}
            <div className="hidden md:flex items-center gap-2 text-sm">
              <Users size={15} className="text-slate-400" />
              <span className="font-semibold text-slate-700">
                {navItems.find(i => i.key === activeView)?.label || 'Patient Queue'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-xs font-bold text-slate-400 uppercase tracking-wider">
              {displayName}
            </span>
            <button
              onClick={handleLogout}
              className="md:hidden flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-500 transition-colors"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DoctorLayout;
