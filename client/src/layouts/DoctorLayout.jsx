import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Activity, Users, Settings } from 'lucide-react';

const DoctorLayout = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex bg-gray-100">
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center space-x-2 text-blue-600">
            <Activity size={24} />
            <h1 className="text-xl font-bold">Doctor Dash</h1>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/doctor" className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/doctor' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Users size={18} />
            <span>Patient Queue</span>
          </Link>
          <div className="flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-400 cursor-not-allowed">
            <Settings size={18} />
            <span>Settings</span>
          </div>
        </nav>
      </aside>
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between md:hidden">
          <h1 className="text-lg font-bold text-blue-600">Doctor Dash</h1>
        </header>
        <div className="flex-1 overflow-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DoctorLayout;
