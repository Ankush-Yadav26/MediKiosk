import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  HeartPulse,
  Printer,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  Activity,
  FileText,
  UserCheck,
  Stethoscope,
  Building2,
  Calendar
} from 'lucide-react';
import { useConsultation } from '../context/ConsultationContext';

const DonePage = () => {
  const navigate = useNavigate();
  const { summary, setSummary, patient, setPatient, setSession, setConsent, language, t } = useConsultation();
  const [tokenNumber] = useState(() => `OPD-${Math.floor(100 + Math.random() * 900)}`);

  const isHindi = language === 'Hindi';
  const patientFirstName = patient?.name ? patient.name.split(' ')[0] : (isHindi ? 'मरीज' : 'Patient');

  const handleFinish = () => {
    localStorage.removeItem('mk_token');
    localStorage.removeItem('mk_summary');
    setPatient(null);
    setSession(null);
    setConsent(false);
    setSummary(null);
    navigate('/');
  };

  const handlePrint = () => {
    window.print();
  };

  const renderValue = (val) => {
    if (!val) return '—';
    const actual = typeof val === 'object' && 'value' in val ? val.value : val;
    if (Array.isArray(actual)) return actual.length > 0 ? actual.join(', ') : '—';
    if (typeof actual === 'object') return JSON.stringify(actual);
    return actual || '—';
  };

  // Helper to extract clean summary fields
  const chiefComplaint = renderValue(summary?.chiefComplaint);
  const hpi = renderValue(summary?.historyOfPresentIllness);
  const pastHistory = renderValue(summary?.pastMedicalHistory);
  const medications = renderValue(summary?.currentMedications || summary?.medications);
  const allergies = renderValue(summary?.allergies);
  const familyHistory = renderValue(summary?.familyHistory);
  const investigations = renderValue(summary?.previousInvestigations);
  const redFlags = renderValue(summary?.potentialRedFlags);

  return (
    <>
      {/* ─── Ambient Full-Screen Hospital Background ──────────────── */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/hospital_bg_ambient.jpg')`, opacity: 0.25 }}
      />
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-gradient-to-br from-blue-50/50 via-white/40 to-indigo-50/30 backdrop-blur-[0.5px]" />

      <div className="relative z-10 max-w-3xl mx-auto py-2 md:py-6 animate-fade-in-up">
        
        {/* ─── Warm & Reassuring Patient Celebration Banner ─────────── */}
        <div className="bg-white/92 backdrop-blur-xl border border-white/90 rounded-[2.5rem] p-6 md:p-8 mb-8 shadow-xl shadow-blue-950/5 text-center relative overflow-hidden">
          {/* Subtle decorative background glow */}
          <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-blue-400/15 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-indigo-300/20 blur-2xl pointer-events-none" />

          {/* Success HeartPulse Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-emerald-50 border-2 border-emerald-200 text-emerald-600 mb-4 shadow-md">
            <CheckCircle2 size={36} />
          </div>

          <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 block mx-auto w-fit">
            <Sparkles size={13} className="text-emerald-600" />
            {isHindi ? 'सफलतापूर्वक भेजा गया' : 'Transferred to Doctor Portal'}
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-3">
            {isHindi ? `सब तैयार है, ${patientFirstName}!` : `You're all set, ${patientFirstName}!`}
          </h1>

          <p className="text-sm md:text-base text-slate-500 font-medium max-w-xl mx-auto leading-relaxed mb-6">
            {isHindi
              ? 'आपका क्लिनिकल सारांश और रिकॉर्ड सुरक्षित रूप से डॉक्टर के डैशबोर्ड पर भेज दिए गए हैं। कृपया प्रतीक्षा क्षेत्र में आराम से बैठें — डॉक्टर आपको जल्द बुलाएंगे।'
              : 'Your symptoms and medical records have been structured into a doctor-ready clinical brief. Please take a seat in the OPD waiting lounge — the doctor will call your token shortly.'}
          </p>

          {/* Token & Waiting Room Info Bar */}
          <div className="inline-flex flex-wrap items-center justify-center gap-4 bg-slate-50 border border-slate-200 py-3 px-6 rounded-2xl shadow-sm text-xs font-bold text-slate-700">
            <span className="flex items-center gap-1.5 text-blue-700">
              <Clock size={14} /> Token: <strong className="font-mono text-sm">{tokenNumber}</strong>
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1.5 text-indigo-700">
              <Building2 size={14} /> Room: <strong>OPD Cabin 104</strong>
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center gap-1.5 text-emerald-700">
              <ShieldCheck size={14} /> Status: <strong>Doctor Queued</strong>
            </span>
          </div>
        </div>

        {/* ─── Premium OPD Consultation Summary Slip ───────────────── */}
        <div className="bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-[2rem] p-6 md:p-8 mb-8 shadow-xl shadow-blue-950/5 relative overflow-hidden print:border-none print:shadow-none">
          {/* Top Slip Header */}
          <div className="flex flex-wrap justify-between items-start border-b border-slate-200 pb-5 mb-6 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-blue-600 text-white rounded-lg flex items-center justify-center font-black text-xs shadow-sm">
                  <Activity size={16} strokeWidth={2.5} />
                </div>
                <h3 className="font-black text-lg uppercase tracking-tight text-slate-900">
                  MediKiosk • Pre-Consultation Brief
                </h3>
              </div>
              <p className="text-[11px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">
                Clinical Intelligence Engine • Automated OPD Intake
              </p>
            </div>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 border border-slate-200 hover:border-blue-600 bg-white text-slate-700 hover:text-blue-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors shadow-sm cursor-pointer print:hidden"
              title="Print consultation slip"
            >
              <Printer size={14} />
              <span>{isHindi ? 'स्लिप प्रिंट करें' : 'Print Slip'}</span>
            </button>
          </div>

          {/* Patient Identity Strip */}
          <div className="bg-blue-50/60 rounded-2xl p-4 mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border border-blue-100">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Patient</span>
              <strong className="text-sm font-bold text-slate-900">{patient?.name || 'Varis'}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Age / Gender</span>
              <strong className="text-sm font-bold text-slate-900">{patient?.age || '21'}y • {patient?.gender || 'Male'}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">MediKiosk ID</span>
              <strong className="text-xs font-mono font-bold text-blue-700">{patient?.patientId || 'MK-2026-6F1BDE'}</strong>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Date & Time</span>
              <strong className="text-xs font-bold text-slate-900">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
            </div>
          </div>

          {/* Structured Clinical Sections */}
          <div className="space-y-5 text-xs md:text-sm">
            {/* Chief Complaint */}
            <div className="border-l-4 border-blue-600 bg-blue-50/30 p-3 rounded-r-xl">
              <span className="text-[11px] font-black text-blue-700 uppercase tracking-wider block mb-0.5">
                Chief Complaint
              </span>
              <p className="font-bold text-slate-900 text-sm md:text-base leading-snug">
                {chiefComplaint}
              </p>
            </div>

            {/* History of Present Illness */}
            <div className="border-l-4 border-indigo-500 bg-indigo-50/30 p-3 rounded-r-xl">
              <span className="text-[11px] font-black text-indigo-700 uppercase tracking-wider block mb-0.5">
                History of Present Illness (HPI)
              </span>
              <p className="font-medium text-slate-800 leading-relaxed">
                {hpi}
              </p>
            </div>

            {/* Grid: Medical History, Allergies & Medications */}
            <div className="grid sm:grid-cols-2 gap-3.5 pt-1">
              <div className="bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Past Medical History
                </span>
                <p className="font-semibold text-slate-800">
                  {pastHistory}
                </p>
              </div>

              <div className="bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Allergies & Reactions
                </span>
                <p className="font-semibold text-slate-800">
                  {allergies}
                </p>
              </div>

              <div className="bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Current Medications
                </span>
                <p className="font-semibold text-slate-800">
                  {medications}
                </p>
              </div>

              <div className="bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Uploaded Records & Investigations
                </span>
                <p className="font-semibold text-slate-800">
                  {investigations}
                </p>
              </div>
            </div>

            {/* Red Flag Triage Assessment */}
            {redFlags && redFlags !== '—' && redFlags !== 'None' && (
              <div className="bg-red-50 border border-red-200 p-3.5 rounded-2xl text-red-800">
                <span className="text-[10px] font-bold uppercase tracking-wider block text-red-700 mb-1">
                  ⚠️ Triage Red Flags (Physician Verification Required)
                </span>
                <p className="font-medium text-xs text-red-900">{redFlags}</p>
              </div>
            )}
          </div>

          {/* Slip Footer Watermark */}
          <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap justify-between items-center text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
            <span>Verified AI Clinical Intake • MediKiosk Engine</span>
            <span>Doctor Consultation Ready</span>
          </div>
        </div>

        {/* ─── Compact Action Button ─────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-sm mx-auto">
          <button
            onClick={handleFinish}
            className="btn-shimmer w-full inline-flex items-center justify-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold py-4 px-8 rounded-full text-xs md:text-sm tracking-wider uppercase transition-all shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            <span>{isHindi ? 'परामर्श समाप्त करें' : 'Finish Consultation'}</span>
            <ArrowRight size={16} />
          </button>
        </div>

        <p className="text-center text-[11px] text-slate-400 mt-4 font-medium">
          {isHindi
            ? 'आपका सत्र सुरक्षित रूप से समाप्त हो जाएगा और अगला मरीज कियोस्क का उपयोग कर सकेगा।'
            : 'Your session will securely close for the next patient in queue.'}
        </p>

      </div>
    </>
  );
};

export default DonePage;
