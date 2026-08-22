import React, { useState } from 'react';
import { ArrowRight, Check, Edit3, HeartPulse, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useConsultation } from '../context/ConsultationContext';

const inputClass = 'w-full border-2 border-[#d3d0c9] rounded-2xl bg-transparent py-3 px-4 font-medium focus:outline-none focus:border-primary';
const familyOptions = [['diabetes', 'Diabetes'], ['stroke', 'Stroke'], ['hypertension', 'High blood pressure'], ['heartDisease', 'Heart disease'], ['cancer', 'Cancer']];

const PatientDashboard = () => {
  const navigate = useNavigate();
  const { patient, setPatient } = useConsultation();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: patient?.name || '', age: patient?.age || '', gender: patient?.gender || '', address: patient?.address || '', contactNumber: patient?.contactNumber || '', abhaId: patient?.abhaId || '',
    existingDiseases: patient?.medicalHistory?.existingDiseases || '', allergies: patient?.medicalHistory?.allergies || '', familyHistory: patient?.medicalHistory?.familyHistory || {}
  });
  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const saveProfile = async (event) => {
    event.preventDefault();
    try {
      const response = await api.put(`/patients/${patient.patientId}`, { name: form.name, age: Number(form.age), gender: form.gender, address: form.address, contactNumber: form.contactNumber, abhaId: form.abhaId, medicalHistory: { ...patient.medicalHistory, existingDiseases: form.existingDiseases, allergies: form.allergies, familyHistory: form.familyHistory } });
      setPatient(response.data.data);
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      console.error(error);
    }
  };

  if (!patient) return <div className="text-center py-20"><p className="font-medium mb-5">Please sign in to view your profile.</p><button onClick={() => navigate('/login')} className="bg-primary text-surface rounded-full px-7 py-4 font-bold uppercase tracking-widest text-sm">Sign in</button></div>;

  return <div className="max-w-4xl mx-auto"><div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"><div><p className="text-xs font-bold tracking-widest uppercase text-[#c65d3a] mb-3">Your care space</p><h2 className="text-5xl md:text-6xl font-black text-primary tracking-tighter uppercase leading-none">Hello,<br />{patient.name.split(' ')[0]}.</h2><p className="mt-4 text-[#737373] font-medium">Your MediKiosk profile keeps your care context ready.</p></div><button onClick={() => navigate('/consent')} className="inline-flex items-center justify-center gap-3 bg-primary text-surface rounded-full px-6 py-4 font-bold uppercase tracking-widest text-sm shadow-lg">Start consultation <ArrowRight size={18} /></button></div><div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6"><form onSubmit={saveProfile} className="bg-surface border-2 border-primary rounded-3xl p-6 md:p-8"><div className="flex items-center justify-between mb-6"><h3 className="text-xl font-black uppercase tracking-wide">Patient profile</h3>{editing ? <button type="submit" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide"><Save size={16} /> Save</button> : <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide"><Edit3 size={16} /> Edit</button>}</div>{saved && <div className="mb-5 rounded-2xl bg-green-50 text-green-800 px-4 py-3 text-sm font-medium inline-flex items-center gap-2"><Check size={16} /> Profile saved</div>}<div className="grid sm:grid-cols-2 gap-4"><label className="text-xs font-bold uppercase tracking-wide">MediKiosk ID<div className="mt-2 px-4 py-3 rounded-2xl bg-bg font-black tracking-wide">{patient.patientId}</div></label><label className="text-xs font-bold uppercase tracking-wide">Email<div className="mt-2 px-4 py-3 rounded-2xl bg-bg font-medium normal-case">{patient.email}</div></label><label className="text-xs font-bold uppercase tracking-wide">Full name<input disabled={!editing} required value={form.name} onChange={update('name')} className={`${inputClass} mt-2 disabled:opacity-70`} /></label><label className="text-xs font-bold uppercase tracking-wide">Age<input disabled={!editing} required type="number" value={form.age} onChange={update('age')} className={`${inputClass} mt-2 disabled:opacity-70`} /></label><label className="text-xs font-bold uppercase tracking-wide">Gender<input disabled={!editing} value={form.gender} onChange={update('gender')} className={`${inputClass} mt-2 disabled:opacity-70`} /></label><label className="text-xs font-bold uppercase tracking-wide">Contact number<input disabled={!editing} value={form.contactNumber} onChange={update('contactNumber')} className={`${inputClass} mt-2 disabled:opacity-70`} /></label><label className="text-xs font-bold uppercase tracking-wide sm:col-span-2">Address<textarea disabled={!editing} value={form.address} onChange={update('address')} rows="2" className={`${inputClass} mt-2 disabled:opacity-70`} /></label><label className="text-xs font-bold uppercase tracking-wide sm:col-span-2">ABHA ID <span className="font-normal normal-case text-[#737373]">(optional)</span><input disabled={!editing} value={form.abhaId} onChange={update('abhaId')} className={`${inputClass} mt-2 disabled:opacity-70`} /></label></div></form><div className="bg-primary text-surface rounded-3xl p-6 md:p-8"><div className="flex items-center gap-3 mb-6"><HeartPulse className="text-[#f2b544]" /><h3 className="text-xl font-black uppercase tracking-wide">Health context</h3></div><div className="space-y-5"><div><p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-2">Existing diseases</p><p className="font-medium">{form.existingDiseases || 'No details added yet.'}</p></div><div><p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-2">Allergies</p><p className="font-medium">{form.allergies || 'No details added yet.'}</p></div><div><p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-2">Family history</p><div className="flex flex-wrap gap-2">{familyOptions.filter(([key]) => form.familyHistory?.[key]).map(([, label]) => <span key={label} className="rounded-full border border-white/30 px-3 py-2 text-xs font-bold">{label}</span>)}{!familyOptions.some(([key]) => form.familyHistory?.[key]) && <span className="font-medium">No details added yet.</span>}</div></div><p className="border-t border-white/20 pt-5 text-sm opacity-70">This information helps create a more complete doctor-ready summary.</p></div></div></div><div className="mt-6 flex justify-between items-center"><span className="text-xs font-bold uppercase tracking-widest text-[#737373]">Profile and history stay linked to your ID</span><button onClick={() => navigate('/consent')} className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide hover:text-[#c65d3a]">Continue to consent <ArrowRight size={17} /></button></div></div>;
};

export default PatientDashboard;
