import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Users, AlertTriangle, CheckCircle2, Clock, ChevronRight,
  Stethoscope, RefreshCw, Search, Zap, Calendar
} from 'lucide-react';
import api from '../services/api';

// ─── Utility ──────────────────────────────────────────────────────────────────
const timeAgo = (dateStr) => {
  if (!dateStr) return 'Unknown';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const triageLabel = (score) => {
  if (score >= 80) return { text: 'CRITICAL', color: 'bg-red-600', textColor: 'text-red-600', border: 'border-red-300', pulse: true };
  if (score >= 60) return { text: 'URGENT',   color: 'bg-orange-500', textColor: 'text-orange-600', border: 'border-orange-300', pulse: false };
  if (score >= 35) return { text: 'MODERATE', color: 'bg-amber-500', textColor: 'text-amber-600', border: 'border-amber-300', pulse: false };
  return              { text: 'ROUTINE',   color: 'bg-green-500', textColor: 'text-green-600', border: 'border-green-300', pulse: false };
};

// ─── Patient Card ─────────────────────────────────────────────────────────────
const PatientCard = ({ patient, isRedFlag, navigate }) => {
  const triage = triageLabel(patient.triageScore);
  const isCompleted = patient.consultationStatus === 'completed';
  const isInProgress = patient.consultationStatus === 'in_progress';

  return (
    <div
      className={`relative group bg-white rounded-2xl border transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 overflow-hidden cursor-pointer ${
        isRedFlag
          ? 'border-red-200 hover:border-red-300 hover:shadow-red-100/60'
          : isCompleted
          ? 'border-slate-200 hover:border-green-200 opacity-80'
          : 'border-slate-200 hover:border-blue-200 hover:shadow-blue-50/80'
      }`}
      onClick={() => navigate(`/doctor/patient/${patient.patientId}`)}
    >
      {/* Red flag left accent */}
      {isRedFlag && !isCompleted && (
        <div className={`absolute left-0 top-0 bottom-0 w-1 ${triage.color} ${triage.pulse ? 'animate-pulse' : ''}`} />
      )}

      <div className={`p-4 ${isRedFlag && !isCompleted ? 'pl-5' : ''}`}>
        <div className="flex items-start justify-between gap-3">
          {/* Avatar + Info */}
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-sm ${
              isCompleted ? 'bg-green-100 text-green-700' :
              isRedFlag   ? 'bg-red-100 text-red-700' :
                            'bg-blue-100 text-blue-700'
            }`}>
              {(patient.name || 'P').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-900 text-sm truncate">{patient.name || 'Unknown'}</span>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                    <CheckCircle2 size={9} /> Done
                  </span>
                )}
                {isInProgress && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    <Clock size={9} /> In Progress
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">
                {patient.patientId} &nbsp;·&nbsp; {patient.age ? `${patient.age}y` : '—'} &nbsp;·&nbsp; {patient.gender || '—'}
              </div>
            </div>
          </div>

          {/* Triage badge / Completed time */}
          {isCompleted ? (
            <span className="shrink-0 text-[11px] font-semibold text-slate-400">{timeAgo(patient.reviewedAt)}</span>
          ) : (
            <div className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide border bg-white ${triage.border} ${triage.textColor}`}>
              {isRedFlag && <AlertTriangle size={9} />}
              {triage.text}
              <span className="text-slate-400 font-normal ml-0.5">·{patient.triageScore}</span>
            </div>
          )}
        </div>

        {/* Chief Complaint */}
        <div className="mt-3 mb-2 flex items-start gap-2">
          <Stethoscope size={13} className="text-slate-400 shrink-0 mt-0.5" />
          <span className="text-xs text-slate-700 font-medium leading-relaxed line-clamp-1">
            {patient.chiefComplaint || 'Not specified'}
          </span>
        </div>

        {/* AI triage reasons — red flag only */}
        {isRedFlag && !isCompleted && patient.triageReasons?.length > 0 && (
          <div className="mt-2 space-y-1">
            {patient.triageReasons.slice(0, 2).map((r, i) => (
              <div key={i} className="flex items-center gap-1.5 text-[11px] text-red-600 bg-red-50 px-2.5 py-1 rounded-lg border border-red-100">
                <Zap size={9} className="shrink-0" />
                <span className="font-medium truncate">{r}</span>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <Clock size={11} />
            <span>{timeAgo(patient.sessionCreatedAt)}</span>
            {patient.completenessScore !== null && (
              <>
                <span className="mx-1">·</span>
                <span className={`font-semibold ${patient.completenessScore >= 70 ? 'text-green-600' : patient.completenessScore >= 45 ? 'text-amber-600' : 'text-red-500'}`}>
                  {patient.completenessScore}% complete
                </span>
              </>
            )}
          </div>
          <span className="text-[11px] font-bold text-blue-600 flex items-center gap-0.5 group-hover:gap-1.5 transition-all">
            View Details <ChevronRight size={12} />
          </span>
        </div>
      </div>
    </div>
  );
};

// ─── Empty State ──────────────────────────────────────────────────────────────
const EmptyState = ({ icon, title, subtitle }) => (
  <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-slate-200 text-center">
    <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-3 text-slate-400">
      {icon}
    </div>
    <h3 className="font-bold text-slate-700 text-sm">{title}</h3>
    <p className="text-slate-400 text-xs mt-1">{subtitle}</p>
  </div>
);

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const DoctorDashboard = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeView = searchParams.get('view') || 'pending';

  const [patients, setPatients] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [pRes, prRes] = await Promise.all([
        api.get('/doctor/patients'),
        api.get('/doctor/profile')
      ]);
      setPatients(pRes.data.data);
      setProfile(prRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Filter by search
  const matchesSearch = (p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (p.name || '').toLowerCase().includes(q) ||
           (p.patientId || '').toLowerCase().includes(q) ||
           (p.chiefComplaint || '').toLowerCase().includes(q);
  };

  const allFiltered = patients.filter(matchesSearch);
  const redFlagQueue = allFiltered.filter(p => p.queueType === 'red_flag' && p.consultationStatus !== 'completed');
  const normalQueue  = allFiltered.filter(p => p.queueType === 'normal'    && p.consultationStatus !== 'completed');
  const completed    = allFiltered.filter(p => p.consultationStatus === 'completed');

  // Which patients to show based on sidebar view selection
  const viewData = {
    pending:   { list: normalQueue,  isRedFlag: false, title: 'Pending Patients',      emptyTitle: 'Normal queue is empty',             emptySub: 'Patients will appear here after check-in', icon: <Clock size={24} /> },
    redflag:   { list: redFlagQueue, isRedFlag: true,  title: 'Red Flag Patients',     emptyTitle: 'No red flag patients right now 🎉',  emptySub: 'All urgent cases cleared',                 icon: <AlertTriangle size={24} /> },
    completed: { list: completed,    isRedFlag: false, title: 'Completed',             emptyTitle: 'No completed consultations yet',     emptySub: 'Reviewed patients will appear here',       icon: <CheckCircle2 size={24} /> }
  };

  const current = viewData[activeView] || viewData.pending;

  const stats = profile?.stats;
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  const doctorName = profile?.name || localStorage.getItem('mk_doctor_name') || 'Doctor';
  const greeting = `Good ${new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-400">Loading patient queue...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] px-6 py-7">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* ─── Greeting + Search ────────────────────────────────── */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {greeting}, {doctorName.replace('Dr.', '').trim()} 👋
            </h1>
            <p className="text-xs text-slate-400 font-medium mt-0.5 flex items-center gap-1.5">
              <Calendar size={11} /> {today}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative w-60">
              <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name, ID, complaint..."
                className="w-full pl-9 pr-4 py-2 text-xs font-medium border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>
            <button
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-600 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* ─── Stats Row ───────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Pending Normal',   value: stats?.pendingNormal   ?? normalQueue.length,  color: 'text-blue-600',  bg: 'bg-blue-50',  border: 'border-blue-100', icon: <Clock size={16} /> },
            { label: '🚨 Red Flags',     value: stats?.pendingRedFlag  ?? redFlagQueue.length, color: 'text-red-600',   bg: 'bg-red-50',   border: 'border-red-100',  icon: <AlertTriangle size={16} /> },
            { label: 'Completed Today',  value: stats?.completedToday  ?? completed.length,    color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100',icon: <CheckCircle2 size={16} /> }
          ].map((s, i) => (
            <div key={i} className={`bg-white rounded-2xl border ${s.border} px-5 py-4 shadow-sm flex items-center gap-4`}>
              <div className={`w-9 h-9 rounded-xl ${s.bg} ${s.color} flex items-center justify-center shrink-0`}>{s.icon}</div>
              <div>
                <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
                <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ─── Active View Heading ─────────────────────────────── */}
        <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl border ${
          activeView === 'redflag'   ? 'bg-red-50 border-red-200 text-red-800' :
          activeView === 'completed' ? 'bg-green-50 border-green-200 text-green-800' :
                                       'bg-blue-50 border-blue-200 text-blue-900'
        }`}>
          <div className={`${activeView === 'redflag' ? 'animate-pulse' : ''}`}>
            {activeView === 'redflag'   ? <AlertTriangle size={18} /> :
             activeView === 'completed' ? <CheckCircle2 size={18} /> :
                                          <Users size={18} />}
          </div>
          <div>
            <span className="font-bold text-sm">{current.title}</span>
            <span className="ml-2 text-xs font-medium opacity-70">— {current.list.length} patients</span>
          </div>
          {activeView === 'redflag' && current.list.length > 0 && (
            <span className="ml-auto text-[11px] font-bold text-red-600 bg-red-100 px-2.5 py-1 rounded-full border border-red-200">
              Prioritise These First
            </span>
          )}
        </div>

        {/* ─── Patient List ─────────────────────────────────────── */}
        {current.list.length === 0 ? (
          <EmptyState
            icon={current.icon}
            title={current.emptyTitle}
            subtitle={current.emptySub}
          />
        ) : (
          <div className="space-y-3">
            {current.list.map(p => (
              <PatientCard
                key={p.patientId}
                patient={p}
                isRedFlag={current.isRedFlag}
                navigate={navigate}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default DoctorDashboard;
