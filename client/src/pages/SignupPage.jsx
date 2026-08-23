import React, { useState } from 'react';
import { ArrowRight, Check, FileImage, LockKeyhole, Plus, X, Activity, Eye, EyeOff, AlertCircle, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useConsultation } from '../context/ConsultationContext';

const diseaseOptions = ['Diabetes', 'Asthma', 'High Blood Pressure', 'Thyroid', 'Heart Disease'];
const allergyOptions = ['Medicines', 'Food', 'Dust / Pollen', 'Latex', 'No Known Allergies'];

const inputClass = 'w-full border-2 border-slate-200 bg-slate-50/60 rounded-xl py-3 px-4 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 shadow-sm transition-all';
const labelClass = 'block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 pl-0.5';

const OptionGroup = ({ label, options, selected, onChange }) => (
  <div>
    <p className={labelClass}>{label}</p>
    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(active ? selected.filter(i => i !== option) : [...selected, option])}
            className={`min-h-12 px-2 py-2 rounded-xl border-2 text-[11px] font-bold leading-tight transition-all ${
              active
                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400 hover:bg-blue-50'
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
    <input
      name={label === 'Existing diseases' ? 'existingDiseasesOther' : 'allergiesOther'}
      placeholder={label === 'Existing diseases' ? 'Other disease or details' : 'Other allergy or details'}
      className={`${inputClass} mt-3`}
    />
  </div>
);

const SectionCard = ({ step, title, subtitle, children }) => (
  <div className="bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-white">
      <div>
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 font-medium mt-0.5">{subtitle}</p>}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
        Step {step}
      </span>
    </div>
    <div className="p-6 space-y-5">{children}</div>
  </div>
);

const SignupPage = () => {
  const navigate = useNavigate();
  const { setPatient } = useConsultation();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    age: '', gender: '', address: '', contactNumber: '', abhaId: '',
    familyOther: '', familyDiabetes: false, familyStroke: false,
    familyHypertension: false, familyHeartDisease: false, familyCancer: false
  });
  const [diseases, setDiseases] = useState([]);
  const [allergies, setAllergies] = useState([]);
  const [healthEvents, setHealthEvents] = useState([{ description: '', report: null }]);
  const [error, setError] = useState('');
  const [createdId, setCreatedId] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const updateEvent = (i, changes) => setHealthEvents(healthEvents.map((item, idx) => idx === i ? { ...item, ...changes } : item));
  const addEvent = () => setHealthEvents([...healthEvents, { description: '', report: null }]);
  const removeEvent = (i) => setHealthEvents(healthEvents.length > 1 ? healthEvents.filter((_, idx) => idx !== i) : [{ description: '', report: null }]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    setLoading(true);
    const data = new FormData();
    const existingDiseasesOther = e.currentTarget.elements.existingDiseasesOther.value;
    const allergiesOther = e.currentTarget.elements.allergiesOther.value;
    const medicalHistory = {
      existingDiseases: [diseases.join(', '), existingDiseasesOther].filter(Boolean).join(', '),
      allergies: [allergies.join(', '), allergiesOther].filter(Boolean).join(', '),
      familyHistory: { diabetes: form.familyDiabetes, stroke: form.familyStroke, hypertension: form.familyHypertension, heartDisease: form.familyHeartDisease, cancer: form.familyCancer, other: form.familyOther },
      pastIssues: healthEvents.map(item => item.description).filter(Boolean)
    };
    Object.entries({ name: form.name, email: form.email, password: form.password, age: form.age, gender: form.gender, address: form.address, contactNumber: form.contactNumber, abhaId: form.abhaId, medicalHistory: JSON.stringify(medicalHistory) })
      .forEach(([k, v]) => data.append(k, v || ''));
    healthEvents.forEach(item => { if (item.report) data.append('medicalReports', item.report); });
    data.append('reportEvents', JSON.stringify(healthEvents.filter(item => item.report).map(item => item.description)));
    try {
      const res = await api.post('/auth/signup', data, { headers: { 'Content-Type': undefined } });
      setPatient(res.data.data);
      setCreatedId(res.data.data.patientId);
    } catch (err) {
      setError(err.response?.data?.message || `Unable to create account${err.response?.status ? ` (${err.response.status})` : ''}.`);
    } finally {
      setLoading(false);
    }
  };

  // ─── Success Screen ──────────────────────────────────────────────────────────
  if (createdId) return (
    <>
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-cover bg-center" style={{ backgroundImage: `url('/hospital_bg_ambient.jpg')`, opacity: 0.25 }} />
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-gradient-to-br from-blue-50/60 via-white/50 to-indigo-50/40" />
      <div className="relative z-10 max-w-lg mx-auto text-center py-16">
        <div className="w-20 h-20 rounded-2xl bg-green-100 border-2 border-green-200 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-100">
          <Check size={36} className="text-green-600" strokeWidth={2.5} />
        </div>
        <p className="text-xs font-black tracking-widest uppercase text-blue-600 mb-2">Profile Ready ✅</p>
        <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-6">Your MediKiosk ID</h2>
        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-2xl py-6 px-8 text-3xl font-black tracking-widest mb-5 shadow-xl shadow-blue-600/25">
          {createdId}
        </div>
        <p className="text-sm font-medium text-slate-500 mb-8">Your profile and health history are saved for future consultations. Save this ID!</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-3 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold py-4 px-8 rounded-full text-sm tracking-wider uppercase shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 transition-all"
        >
          Open Dashboard <ArrowRight size={18} />
        </button>
      </div>
    </>
  );

  // ─── Main Signup Form ────────────────────────────────────────────────────────
  return (
    <>
      {/* Full-screen hospital background */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/hospital_bg_ambient.jpg')`, opacity: 0.22 }}
      />
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-gradient-to-br from-blue-50/50 via-white/40 to-indigo-50/30" />

      <div className="relative z-10 max-w-3xl mx-auto">

        {/* Page Header */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Build Your <span className="text-[#2563eb]">Care Profile.</span>
              </h1>
              <p className="mt-2 text-slate-500 font-medium text-sm">
                Complete your profile once. We'll use it to make future consultations smarter.
              </p>
            </div>
            <div className="shrink-0 mb-1 sm:mb-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black tracking-wider uppercase text-blue-700 bg-blue-50 border border-blue-200/80 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                One-time Setup
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Global error */}
          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-2xl px-5 py-4 text-sm font-semibold">
              <AlertCircle size={16} className="shrink-0" /> {error}
            </div>
          )}

          {/* ─── Step 1: Patient Profile ──────────────────────────── */}
          <SectionCard step={1} title="Patient Profile" subtitle="Basic information for your medical record">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Full Name</label>
                <input required value={form.name} onChange={update('name')} placeholder="Your full name" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input required type="email" value={form.email} onChange={update('email')} placeholder="you@email.com" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Age</label>
                <input required type="number" min="0" max="130" value={form.age} onChange={update('age')} placeholder="Your age" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Gender</label>
                <select required value={form.gender} onChange={update('gender')} className={inputClass}>
                  <option value="">Select gender</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                  <option>Prefer not to say</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Address</label>
                <textarea required value={form.address} onChange={update('address')} placeholder="Your current address" rows={2} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Contact Number</label>
                <input required type="tel" value={form.contactNumber} onChange={update('contactNumber')} placeholder="10-digit number" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>ABHA ID <span className="normal-case font-normal text-slate-400">(optional)</span></label>
                <input value={form.abhaId} onChange={update('abhaId')} placeholder="Optional" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Password</label>
                <div className="relative">
                  <LockKeyhole size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    required minLength={8}
                    type={showPass ? 'text' : 'password'}
                    value={form.password} onChange={update('password')}
                    placeholder="At least 8 characters"
                    className={`${inputClass} pl-10 pr-10`}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className={labelClass}>Confirm Password</label>
                <div className="relative">
                  <input
                    required type={showConfirmPass ? 'text' : 'password'}
                    value={form.confirmPassword} onChange={update('confirmPassword')}
                    placeholder="Repeat password"
                    className={`${inputClass} pr-10`}
                  />
                  <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                    {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* ─── Step 2: Medical History ──────────────────────────── */}
          <SectionCard step={2} title="Medical History" subtitle="Help doctors understand your health background">
            <OptionGroup label="Existing diseases" options={diseaseOptions} selected={diseases} onChange={setDiseases} />
            <OptionGroup label="Allergies" options={allergyOptions} selected={allergies} onChange={setAllergies} />

            <div>
              <p className={labelClass}>Family History</p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[['familyDiabetes', 'Diabetes'], ['familyStroke', 'Stroke'], ['familyHypertension', 'High BP'], ['familyHeartDisease', 'Heart Disease'], ['familyCancer', 'Cancer']].map(([field, label]) => (
                  <label key={field} className={`flex items-center justify-center text-center min-h-12 rounded-xl border-2 px-2 py-2 text-[11px] font-bold cursor-pointer transition-all ${form[field] ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20' : 'border-slate-200 text-slate-600 hover:border-blue-400 hover:bg-blue-50'}`}>
                    <input className="sr-only" type="checkbox" checked={form[field]} onChange={e => setForm({ ...form, [field]: e.target.checked })} />
                    {label}
                  </label>
                ))}
              </div>
              <input value={form.familyOther} onChange={update('familyOther')} placeholder="Other family history details" className={`${inputClass} mt-3`} />
            </div>
          </SectionCard>

          {/* ─── Step 3: Health Journey ───────────────────────────── */}
          <SectionCard step={3} title="Health Journey" subtitle="Add previous health events with optional reports">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-slate-500 font-medium">Add each previous health event separately</p>
              <button
                type="button" onClick={addEvent}
                className="inline-flex items-center gap-1.5 border-2 border-blue-600 text-blue-600 hover:bg-blue-50 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition-all"
              >
                <Plus size={13} /> Add Event
              </button>
            </div>
            <div className="space-y-3">
              {healthEvents.map((item, i) => (
                <div key={i} className="border-2 border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                  <div className="flex gap-2">
                    <input
                      value={item.description}
                      onChange={e => updateEvent(i, { description: e.target.value })}
                      placeholder={`Health event ${i + 1}, e.g. dengue in 2022`}
                      className={inputClass}
                    />
                    <button
                      type="button" onClick={() => removeEvent(i)}
                      className="shrink-0 w-11 rounded-xl border-2 border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-200 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <label className="mt-2.5 inline-flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wide cursor-pointer hover:text-blue-600 transition-colors">
                    <FileImage size={14} />
                    {item.report ? item.report.name : 'Add report if available'}
                    <input type="file" accept="image/*,.pdf" className="hidden" onChange={e => updateEvent(i, { report: e.target.files?.[0] || null })} />
                  </label>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* Submit */}
          <div className="pb-8">
            <button
              type="submit" disabled={loading}
              className="btn-shimmer w-full inline-flex items-center justify-center gap-3 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white font-bold py-4 rounded-full text-sm tracking-wider uppercase shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              {loading ? 'Creating Profile...' : 'Create MediKiosk ID'}
              {!loading && <ArrowRight size={18} />}
            </button>
            <p className="text-center text-xs text-slate-400 mt-3 font-medium">
              Already have an account?{' '}
              <button type="button" onClick={() => navigate('/login')} className="text-blue-600 font-bold hover:underline">
                Sign In
              </button>
            </p>
          </div>
        </form>
      </div>
    </>
  );
};

export default SignupPage;
