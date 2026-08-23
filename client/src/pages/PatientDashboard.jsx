import React, { useState } from 'react';
import { ArrowRight, Check, Edit3, HeartPulse, Save, UserRound, ShieldCheck, Activity, Sparkles, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useConsultation } from '../context/ConsultationContext';

const inputClass = 'w-full border-2 border-slate-200 bg-slate-50/60 rounded-xl py-3 px-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 shadow-sm transition-all';
const labelClass = 'block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 pl-0.5';

const familyOptions = [
  ['diabetes', 'Diabetes'],
  ['stroke', 'Stroke'],
  ['hypertension', 'High Blood Pressure'],
  ['heartDisease', 'Heart Disease'],
  ['cancer', 'Cancer']
];

const PatientDashboard = () => {
  const navigate = useNavigate();
  const { patient, setPatient } = useConsultation();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: patient?.name || '',
    age: patient?.age || '',
    gender: patient?.gender || '',
    address: patient?.address || '',
    contactNumber: patient?.contactNumber || '',
    abhaId: patient?.abhaId || '',
    existingDiseases: patient?.medicalHistory?.existingDiseases || '',
    allergies: patient?.medicalHistory?.allergies || '',
    familyHistory: patient?.medicalHistory?.familyHistory || {}
  });

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const saveProfile = async (event) => {
    event.preventDefault();
    try {
      const response = await api.put(`/patients/${patient.patientId}`, {
        name: form.name,
        age: Number(form.age),
        gender: form.gender,
        address: form.address,
        contactNumber: form.contactNumber,
        abhaId: form.abhaId,
        medicalHistory: {
          ...patient.medicalHistory,
          existingDiseases: form.existingDiseases,
          allergies: form.allergies,
          familyHistory: form.familyHistory
        }
      });
      setPatient(response.data.data);
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      console.error(error);
    }
  };

  if (!patient) {
    return (
      <div className="relative max-w-md mx-auto text-center py-20 animate-fade-in-up">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 border-2 border-blue-200 flex items-center justify-center mx-auto mb-5 text-blue-600 shadow-md">
          <UserRound size={32} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">Access Your Dashboard</h2>
        <p className="text-sm font-medium text-slate-500 mb-6">Please sign in to view and manage your care profile.</p>
        <button
          onClick={() => navigate('/login')}
          className="btn-shimmer inline-flex items-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-full px-8 py-3.5 font-bold uppercase tracking-wider text-xs shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          Patient Sign In <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  return (
    <>
      {/* ─── Ambient Full-Screen Hospital Background ──────────────── */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/hospital_bg_ambient.jpg')`, opacity: 0.25 }}
      />
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-gradient-to-br from-blue-50/50 via-white/40 to-indigo-50/30 backdrop-blur-[0.5px]" />

      <div className="relative z-10 max-w-5xl mx-auto space-y-8 animate-fade-in-up">
        
        {/* ─── Top Care Space Hero Banner ──────────────────────────── */}
        <div className="relative bg-white/90 backdrop-blur-xl border border-white/90 rounded-[2rem] p-6 md:p-8 shadow-xl shadow-blue-950/5 flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden">
          {/* Subtle decorative glow */}
          <div className="absolute -top-10 -left-10 w-56 h-56 bg-blue-400/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -right-10 w-56 h-56 bg-indigo-300/20 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center gap-5 relative z-10">
            {/* Friendly Doctor Avatar */}
            <div className="relative group shrink-0">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden border-2 border-white bg-blue-50 shadow-md relative">
                <img
                  src="/welcome_doctor_hero.jpg"
                  alt="Doctor"
                  className="w-full h-full object-cover object-top scale-105 group-hover:scale-110 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = '/doctor_waving.jpg';
                  }}
                />
              </div>
              {/* Animated Waving Badge */}
              <span
                className="absolute -bottom-1.5 -right-1.5 bg-blue-600 text-white text-xs font-black w-7 h-7 rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-wave"
              >
                👋
              </span>
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase text-blue-700 bg-blue-50 border border-blue-200/80 mb-2">
                <Sparkles size={12} className="text-blue-600" />
                Personal Health Space
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                Hello, <span className="text-[#2563eb]">{patient.name.split(' ')[0]}</span>.
              </h2>
              <p className="mt-1 text-slate-500 text-xs md:text-sm font-medium">
                Your MediKiosk profile keeps your clinical history ready for instant doctor triage.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
            <button
              onClick={() => navigate('/consent')}
              className="btn-shimmer inline-flex items-center justify-center gap-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-full px-7 py-3.5 font-bold uppercase tracking-wider text-xs md:text-sm shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              Start Consultation <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* ─── Profile & Health Context Grid ────────────────────────── */}
        <div className="grid lg:grid-cols-[1.25fr_0.75fr] gap-6">
          
          {/* Left Card: Patient Profile Details */}
          <form onSubmit={saveProfile} className="bg-white/92 backdrop-blur-xl border border-slate-200/80 rounded-[2rem] p-6 md:p-8 shadow-sm relative">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black shadow-sm">
                  <UserRound size={16} />
                </div>
                <h3 className="text-base font-black uppercase tracking-wide text-slate-900">Patient Profile</h3>
              </div>

              {editing ? (
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer"
                >
                  <Save size={14} /> Save Profile
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-blue-600 hover:text-blue-600 text-slate-700 bg-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer"
                >
                  <Edit3 size={14} /> Edit
                </button>
              )}
            </div>

            {saved && (
              <div className="mb-5 rounded-xl bg-green-50 border border-green-200 text-green-800 px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 shadow-sm animate-fade-in-up">
                <Check size={16} className="text-green-600" /> Changes saved to your clinical profile!
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>MediKiosk ID</label>
                <div className="py-2.5 px-4 rounded-xl bg-blue-50 border border-blue-100 text-blue-900 font-black text-sm tracking-wider flex items-center justify-between">
                  <span>{patient.patientId}</span>
                  <ShieldCheck size={16} className="text-blue-600" />
                </div>
              </div>

              <div>
                <label className={labelClass}>Email Address</label>
                <div className="py-2.5 px-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium text-sm truncate">
                  {patient.email}
                </div>
              </div>

              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  disabled={!editing}
                  required
                  value={form.name}
                  onChange={update('name')}
                  className={`${inputClass} ${!editing ? 'bg-slate-50/40 border-slate-200 text-slate-700' : ''}`}
                />
              </div>

              <div>
                <label className={labelClass}>Age</label>
                <input
                  disabled={!editing}
                  required
                  type="number"
                  value={form.age}
                  onChange={update('age')}
                  className={`${inputClass} ${!editing ? 'bg-slate-50/40 border-slate-200 text-slate-700' : ''}`}
                />
              </div>

              <div>
                <label className={labelClass}>Gender</label>
                <input
                  disabled={!editing}
                  value={form.gender}
                  onChange={update('gender')}
                  className={`${inputClass} ${!editing ? 'bg-slate-50/40 border-slate-200 text-slate-700' : ''}`}
                />
              </div>

              <div>
                <label className={labelClass}>Contact Number</label>
                <input
                  disabled={!editing}
                  value={form.contactNumber}
                  onChange={update('contactNumber')}
                  className={`${inputClass} ${!editing ? 'bg-slate-50/40 border-slate-200 text-slate-700' : ''}`}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Address</label>
                <textarea
                  disabled={!editing}
                  value={form.address}
                  onChange={update('address')}
                  rows="2"
                  className={`${inputClass} ${!editing ? 'bg-slate-50/40 border-slate-200 text-slate-700' : ''}`}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  ABHA ID <span className="font-normal normal-case text-slate-400">(Ayushman Bharat Health Account)</span>
                </label>
                <input
                  disabled={!editing}
                  value={form.abhaId}
                  onChange={update('abhaId')}
                  placeholder="e.g. 14-digit ABHA ID"
                  className={`${inputClass} ${!editing ? 'bg-slate-50/40 border-slate-200 text-slate-700' : ''}`}
                />
              </div>
            </div>
          </form>

          {/* Right Card: Health Context */}
          <div className="bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#2563eb] text-white rounded-[2rem] p-6 md:p-8 shadow-xl shadow-blue-950/15 flex flex-col justify-between relative overflow-hidden">
            {/* Ambient Background Orbs */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-white/15">
                <div className="w-8 h-8 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center text-white shadow-inner">
                  <HeartPulse size={18} className="text-blue-200" />
                </div>
                <h3 className="text-base font-black uppercase tracking-wide text-white">Health Context</h3>
              </div>

              <div className="space-y-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200/70 mb-1.5">Existing Diseases</p>
                  <p className="text-sm font-semibold bg-white/10 rounded-xl px-3.5 py-2 border border-white/10 text-white">
                    {form.existingDiseases || 'None reported'}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200/70 mb-1.5">Allergies</p>
                  <p className="text-sm font-semibold bg-white/10 rounded-xl px-3.5 py-2 border border-white/10 text-white">
                    {form.allergies || 'None reported'}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-blue-200/70 mb-2">Family History</p>
                  <div className="flex flex-wrap gap-2">
                    {familyOptions
                      .filter(([key]) => form.familyHistory?.[key])
                      .map(([, label]) => (
                        <span key={label} className="rounded-full bg-blue-500/30 border border-blue-300/40 px-3 py-1 text-xs font-bold text-blue-100 shadow-sm">
                          {label}
                        </span>
                      ))}
                    {!familyOptions.some(([key]) => form.familyHistory?.[key]) && (
                      <span className="text-xs font-medium text-blue-200/60 bg-white/5 rounded-xl px-3 py-2 border border-white/10 w-full block">
                        No family conditions recorded.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 border-t border-white/15 pt-4 mt-6">
              <p className="text-[11px] text-blue-200/80 font-medium leading-relaxed">
                This context is automatically integrated into AI doctor summaries for faster OPD diagnosis.
              </p>
            </div>
          </div>

        </div>

        {/* ─── Bottom Navigation Bar ──────────────────────────────── */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Profile and history stay linked to your ID: <strong className="text-slate-700">{patient.patientId}</strong>
          </span>
          <button
            onClick={() => navigate('/consent')}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 hover:text-blue-800 transition-colors cursor-pointer group"
          >
            Continue to Consultation Consent <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>
    </>
  );
};

export default PatientDashboard;
