import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, FileImage, LockKeyhole, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useConsultation } from '../context/ConsultationContext';

const inputClass = 'w-full border-2 border-[#d3d0c9] rounded-2xl bg-transparent py-3 px-4 font-medium focus:outline-none focus:border-primary';
const diseaseOptions = ['Diabetes', 'Asthma', 'High blood pressure', 'Thyroid', 'Heart disease'];
const allergyOptions = ['Medicines', 'Food', 'Dust / pollen', 'Latex', 'No known allergies'];

const OptionGroup = ({ label, options, selected, onChange }) => (
  <div>
    <p className="text-sm font-bold uppercase tracking-wide mb-3">{label}</p>
    <div className="grid grid-cols-5 gap-2">
      {options.map((option) => {
        const active = selected.includes(option);
        return <button key={option} type="button" aria-pressed={active} onClick={() => onChange(active ? selected.filter((item) => item !== option) : [...selected, option])} className={`min-h-14 px-2 py-2 rounded-xl border-2 text-[11px] sm:text-xs font-bold leading-tight transition-colors ${active ? 'bg-primary text-surface border-primary' : 'bg-transparent text-primary border-[#d3d0c9] hover:bg-bg'}`}>{option}</button>;
      })}
    </div>
    <input name={label === 'Existing diseases' ? 'existingDiseasesOther' : 'allergiesOther'} placeholder={label === 'Existing diseases' ? 'Other disease or details' : 'Other allergy or details'} className={`${inputClass} mt-3`} />
  </div>
);

const SignupPage = () => {
  const navigate = useNavigate();
  const { setPatient } = useConsultation();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', age: '', gender: '', address: '', contactNumber: '', abhaId: '', familyOther: '', familyDiabetes: false, familyStroke: false, familyHypertension: false, familyHeartDisease: false, familyCancer: false });
  const [diseases, setDiseases] = useState([]);
  const [allergies, setAllergies] = useState([]);
  const [healthEvents, setHealthEvents] = useState([{ description: '', report: null }]);
  const [error, setError] = useState('');
  const [createdId, setCreatedId] = useState('');
  const [loading, setLoading] = useState(false);
  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });
  const updateEvent = (index, changes) => setHealthEvents(healthEvents.map((item, itemIndex) => itemIndex === index ? { ...item, ...changes } : item));
  const addEvent = () => setHealthEvents([...healthEvents, { description: '', report: null }]);
  const removeEvent = (index) => setHealthEvents(healthEvents.length > 1 ? healthEvents.filter((_, itemIndex) => itemIndex !== index) : [{ description: '', report: null }]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');
    setLoading(true);
    const data = new FormData();
    const existingDiseasesOther = event.currentTarget.elements.existingDiseasesOther.value;
    const allergiesOther = event.currentTarget.elements.allergiesOther.value;
    const medicalHistory = { existingDiseases: [diseases.join(', '), existingDiseasesOther].filter(Boolean).join(', '), allergies: [allergies.join(', '), allergiesOther].filter(Boolean).join(', '), familyHistory: { diabetes: form.familyDiabetes, stroke: form.familyStroke, hypertension: form.familyHypertension, heartDisease: form.familyHeartDisease, cancer: form.familyCancer, other: form.familyOther }, pastIssues: healthEvents.map((item) => item.description).filter(Boolean) };
    Object.entries({ name: form.name, email: form.email, password: form.password, age: form.age, gender: form.gender, address: form.address, contactNumber: form.contactNumber, abhaId: form.abhaId, medicalHistory: JSON.stringify(medicalHistory) }).forEach(([key, value]) => data.append(key, value || ''));
    healthEvents.forEach((item) => { if (item.report) data.append('medicalReports', item.report); });
    data.append('reportEvents', JSON.stringify(healthEvents.filter((item) => item.report).map((item) => item.description)));
    try {
      const response = await api.post('/auth/signup', data, { headers: { 'Content-Type': undefined } });
      setPatient(response.data.data);
      setCreatedId(response.data.data.patientId);
    } catch (err) {
      setError(err.response?.data?.message || `Unable to create your account right now${err.response?.status ? ` (${err.response.status})` : ''}.`);
    } finally {
      setLoading(false);
    }
  };

  if (createdId) return <div className="max-w-xl mx-auto text-center"><div className="w-16 h-16 rounded-full bg-[#c65d3a] text-white flex items-center justify-center mx-auto mb-8"><Check size={32} /></div><p className="text-xs font-bold tracking-widest uppercase text-[#c65d3a] mb-3">Your profile is ready</p><h2 className="text-5xl font-black text-primary tracking-tighter uppercase leading-none mb-6">Your MediKiosk ID</h2><div className="bg-primary text-surface rounded-3xl p-7 text-3xl font-black tracking-widest mb-5">{createdId}</div><p className="text-sm font-medium text-[#737373] mb-9">Your profile and health history are saved for future consultations.</p><button onClick={() => navigate('/dashboard')} className="inline-flex items-center gap-3 bg-primary text-surface font-bold py-5 px-8 rounded-full text-sm tracking-widest uppercase">Open dashboard <ArrowRight size={18} /></button></div>;

  return <div className="max-w-3xl mx-auto"><button onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#737373] hover:text-primary mb-8"><ArrowLeft size={16} /> Back home</button><div className="mb-8"><p className="text-xs font-bold tracking-widest uppercase text-[#c65d3a] mb-3">One-time setup</p><h2 className="text-5xl md:text-6xl font-black text-primary tracking-tighter uppercase leading-none">Build your<br />care profile.</h2><p className="mt-4 text-[#737373] font-medium">Complete your profile once. We will use it to make future consultations more useful.</p></div><form onSubmit={handleSubmit} className="space-y-8">{error && <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-800">{error}</div>}<section className="bg-surface border-2 border-primary rounded-3xl p-6 md:p-8"><div className="flex items-center justify-between mb-5"><h3 className="text-xl font-black uppercase tracking-wide">Patient profile</h3><span className="text-xs font-bold uppercase tracking-widest text-[#737373]">Step 1</span></div><div className="grid sm:grid-cols-2 gap-4"><label className="text-sm font-bold uppercase tracking-wide">Full name<input required value={form.name} onChange={update('name')} placeholder="Your full name" className={`${inputClass} mt-2`} /></label><label className="text-sm font-bold uppercase tracking-wide">Email<input required type="email" value={form.email} onChange={update('email')} placeholder="you@email.com" className={`${inputClass} mt-2`} /></label><label className="text-sm font-bold uppercase tracking-wide">Age<input required type="number" min="0" max="130" value={form.age} onChange={update('age')} placeholder="Your age" className={`${inputClass} mt-2`} /></label><label className="text-sm font-bold uppercase tracking-wide">Gender<select required value={form.gender} onChange={update('gender')} className={`${inputClass} mt-2`}><option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></label><label className="text-sm font-bold uppercase tracking-wide sm:col-span-2">Address<textarea required value={form.address} onChange={update('address')} placeholder="Your current address" rows="2" className={`${inputClass} mt-2`} /></label><label className="text-sm font-bold uppercase tracking-wide">Contact number<input required type="tel" value={form.contactNumber} onChange={update('contactNumber')} placeholder="10-digit contact number" className={`${inputClass} mt-2`} /></label><label className="text-sm font-bold uppercase tracking-wide">ABHA ID <span className="font-normal normal-case text-[#737373]">(optional)</span><input value={form.abhaId} onChange={update('abhaId')} placeholder="Optional" className={`${inputClass} mt-2`} /></label><label className="text-sm font-bold uppercase tracking-wide">Password<div className="relative mt-2"><LockKeyhole size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#737373]" /><input required minLength="8" type="password" value={form.password} onChange={update('password')} placeholder="At least 8 characters" className={`${inputClass} pl-11`} /></div></label><label className="text-sm font-bold uppercase tracking-wide">Confirm password<input required type="password" value={form.confirmPassword} onChange={update('confirmPassword')} placeholder="Repeat your password" className={`${inputClass} mt-2`} /></label></div></section><section className="bg-surface border-2 border-primary rounded-3xl p-6 md:p-8"><div className="flex items-center justify-between mb-5"><h3 className="text-xl font-black uppercase tracking-wide">Medical history</h3><span className="text-xs font-bold uppercase tracking-widest text-[#737373]">Step 2</span></div><div className="space-y-6"><OptionGroup label="Existing diseases" options={diseaseOptions} selected={diseases} onChange={setDiseases} /><OptionGroup label="Allergies" options={allergyOptions} selected={allergies} onChange={setAllergies} /><div><p className="text-sm font-bold uppercase tracking-wide mb-3">Family history</p><div className="grid grid-cols-2 sm:grid-cols-5 gap-2">{[['familyDiabetes', 'Diabetes'], ['familyStroke', 'Stroke'], ['familyHypertension', 'High BP'], ['familyHeartDisease', 'Heart disease'], ['familyCancer', 'Cancer']].map(([field, label]) => <label key={field} className={`flex items-center justify-center text-center min-h-12 rounded-xl border-2 px-2 py-2 text-[11px] font-bold cursor-pointer ${form[field] ? 'bg-primary text-surface border-primary' : 'border-[#d3d0c9]'}`}><input className="sr-only" type="checkbox" checked={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.checked })} />{label}</label>)}</div><input value={form.familyOther} onChange={update('familyOther')} placeholder="Other family history" className={`${inputClass} mt-3`} /></div></div></section><section className="bg-surface border-2 border-primary rounded-3xl p-6 md:p-8"><div className="flex items-start justify-between gap-4 mb-5"><div><h3 className="text-xl font-black uppercase tracking-wide">Health journey</h3><p className="text-sm text-[#737373] mt-1">Add each previous health event separately.</p></div><button type="button" onClick={addEvent} className="inline-flex items-center gap-2 border-2 border-primary rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide"><Plus size={15} /> Add event</button></div><div className="space-y-4">{healthEvents.map((item, index) => <div key={index} className="border-2 border-[#d3d0c9] rounded-2xl p-4"><div className="flex gap-2"><input value={item.description} onChange={(event) => updateEvent(index, { description: event.target.value })} placeholder={`Health event ${index + 1}, e.g. dengue in 2022`} className={inputClass} /><button type="button" onClick={() => removeEvent(index)} aria-label="Remove health event" className="shrink-0 w-12 rounded-2xl border-2 border-[#d3d0c9] flex items-center justify-center"><X size={18} /></button></div><label className="mt-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#737373] cursor-pointer"><FileImage size={16} /> {item.report ? item.report.name : 'Add report if available'}<input type="file" accept="image/*,.pdf" className="hidden" onChange={(event) => updateEvent(index, { report: event.target.files?.[0] || null })} /></label></div>)}</div></section><button disabled={loading} className="w-full inline-flex items-center justify-center gap-3 bg-primary hover:bg-black disabled:bg-[#a09e99] text-surface font-bold py-5 rounded-full text-sm tracking-widest uppercase transition-all">{loading ? 'Saving profile...' : 'Create MediKiosk ID'} <ArrowRight size={18} /></button></form></div>;
};

export default SignupPage;
