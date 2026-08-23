import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, FileText, CheckCircle, Edit3, Link as LinkIcon, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../services/api';

/**
 * Renders a single evidence-linked summary field.
 * Supports both the new { value, source } format and the old plain format.
 */
const SummaryField = ({ fieldKey, val, editing, onEdit }) => {
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const label = fieldKey.replace(/([A-Z])/g, ' $1').trim();

  // Handle new evidence-linked format
  const isEvidence = val && typeof val === 'object' && 'value' in val && 'source' in val;
  const displayValue = isEvidence ? val.value : val;
  const source = isEvidence ? val.source : null;

  const renderValue = (v) => {
    if (Array.isArray(v)) {
      return v.length > 0
        ? <ul className="list-disc pl-4 space-y-1">{v.map((item, i) => <li key={i}>{item}</li>)}</ul>
        : <span className="text-gray-400 italic">None reported</span>;
    }
    return <span>{v || <span className="text-gray-400 italic">None reported</span>}</span>;
  };

  return (
    <div className="border-b border-gray-50 last:border-0 pb-5 last:pb-0">
      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{label}</h4>

      {editing ? (
        <textarea
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
          rows={Array.isArray(displayValue) ? Math.max(displayValue.length + 1, 3) : 3}
          value={Array.isArray(displayValue) ? displayValue.join('\n') : (displayValue || '')}
          onChange={(e) => {
            const newVal = Array.isArray(displayValue)
              ? e.target.value.split('\n')
              : e.target.value;
            onEdit(fieldKey, isEvidence ? { ...val, value: newVal } : newVal);
          }}
        />
      ) : (
        <div className="text-gray-800 text-sm whitespace-pre-line bg-gray-50 p-3 rounded-lg border border-gray-100">
          {renderValue(displayValue)}
        </div>
      )}

      {/* Evidence source badge */}
      {source && !editing && (
        <button
          onClick={() => setEvidenceOpen(o => !o)}
          className="mt-2 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          <LinkIcon size={11} />
          Source
          {evidenceOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        </button>
      )}
      {evidenceOpen && source && (
        <div className="mt-1 px-3 py-2 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-700">
          {source}
        </div>
      )}
    </div>
  );
};

const PatientDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editedSummary, setEditedSummary] = useState(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => { fetchDetails(); }, [id]);

  const fetchDetails = async () => {
    try {
      const res = await api.get(`/doctor/patient/${id}`);
      setData(res.data.data);
      if (res.data.data.summary) {
        setEditedSummary(res.data.data.summary.summary);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      if (editing) {
        await api.put(`/doctor/summary/${data.summary._id}`, { summary: editedSummary });
      }
      await api.post(`/doctor/summary/${data.summary._id}/confirm`);
      await fetchDetails();
      setEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setConfirming(false);
    }
  };

  const handleSummaryChange = (field, value) => {
    setEditedSummary({ ...editedSummary, [field]: value });
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div></div>;
  if (!data || !data.patient) return <div className="text-center py-20 text-gray-500">Patient not found</div>;

  const { patient, summary, redFlags, documents, extractions, review } = data;
  const isVerified = summary?.status === 'verified' || review?.status === 'verified';
  const completenessScore = summary?.completenessScore ?? null;
  const missingFields = summary?.missingFields ?? [];

  // Build medical timeline: health events from patient profile + uploaded documents
  const timelineEvents = [];
  if (patient.medicalHistory?.pastIssues) {
    timelineEvents.push({ date: 'Past History', label: patient.medicalHistory.pastIssues, color: 'bg-purple-500' });
  }
  documents.forEach(doc => {
    const ext = extractions.find(e => e.documentId === doc._id?.toString() || e.documentId === doc._id);
    timelineEvents.push({
      date: new Date(doc.uploadedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' }),
      label: doc.fileName,
      sublabel: ext?.diagnoses?.join(', ') || ext?.medications?.[0]?.name || doc.documentType,
      color: 'bg-blue-500'
    });
  });
  timelineEvents.push({ date: 'Today', label: 'Current Consultation', sublabel: summary?.summary?.chiefComplaint?.value || summary?.summary?.chiefComplaint || 'Active', color: 'bg-green-500', today: true });

  return (
    <div className="max-w-5xl mx-auto pb-20">
      {/* Header */}
      <div className="flex items-center mb-6">
        <button onClick={() => navigate('/doctor')} className="mr-4 text-gray-500 hover:text-gray-900">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Patient Details</h1>
      </div>

      {/* Patient info bar */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-5 shadow-sm flex flex-wrap gap-6 justify-between items-center">
        <div>
          <div className="text-xs text-gray-400 font-semibold uppercase mb-1">Patient</div>
          <div className="font-bold text-gray-900 text-lg">{patient.name}</div>
          <div className="text-sm text-gray-500">{patient.age}y · {patient.gender} · {patient.patientId}</div>
        </div>

        {/* Completeness score badge */}
        {completenessScore !== null && (
          <div className="text-right">
            <div className="text-xs text-gray-400 font-semibold uppercase mb-1">History Completeness</div>
            <div className={`text-2xl font-black ${completenessScore >= 75 ? 'text-green-600' : completenessScore >= 45 ? 'text-amber-600' : 'text-red-600'}`}>
              {completenessScore}%
            </div>
            {missingFields.length > 0 && (
              <div className="text-xs text-gray-400 mt-1">Missing: {missingFields.slice(0, 2).join(', ')}{missingFields.length > 2 ? ` +${missingFields.length - 2}` : ''}</div>
            )}
          </div>
        )}
      </div>

      {/* Red Flags */}
      {redFlags?.length > 0 && (
        <div className="mb-5 space-y-3">
          {redFlags.map(rf => (
            <div key={rf._id} className="bg-red-50 border-l-4 border-red-600 p-4 rounded-r-xl flex items-start gap-3">
              <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={20} />
              <div>
                <h4 className="text-red-800 font-bold text-sm">⚠️ Triage Alert — Not a diagnosis</h4>
                <p className="text-red-700 text-sm mt-1">{rf.message}</p>
                <p className="text-red-500 text-xs mt-2">Source: Automated rule-based detection. Clinical verification required.</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Evidence-linked Summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className={`px-5 py-4 border-b flex justify-between items-center ${isVerified ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'}`}>
              <div className="flex items-center gap-2">
                <FileText className={isVerified ? 'text-green-600' : 'text-blue-600'} size={18} />
                <h3 className={`font-bold ${isVerified ? 'text-green-800' : 'text-blue-800'}`}>
                  {isVerified ? 'Physician-Verified Summary' : 'AI-Generated Clinical Draft'}
                </h3>
              </div>
              <div className="text-xs font-bold uppercase tracking-wide">
                {isVerified
                  ? <span className="flex items-center text-green-700"><CheckCircle size={13} className="mr-1" />Verified</span>
                  : <span className="text-blue-700">Pending Review</span>}
              </div>
            </div>

            <div className="p-6 space-y-6">
              {!summary ? (
                <p className="text-gray-500 text-sm">Summary has not been generated yet.</p>
              ) : (
                <>
                  {/* AI disclaimer */}
                  {!isVerified && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-xs text-amber-800">
                      <strong>AI-Generated Draft</strong> — Each field shows its data source. Review and verify before clinical use.
                      Physician is responsible for final clinical judgment.
                    </div>
                  )}

                  {Object.entries(editedSummary || {}).map(([key, val]) => (
                    <SummaryField
                      key={key}
                      fieldKey={key}
                      val={val}
                      editing={editing}
                      onEdit={handleSummaryChange}
                    />
                  ))}

                  <div className="pt-6 border-t border-gray-100 flex justify-end space-x-3">
                    {isVerified ? (
                      <div className="text-sm text-green-600 font-medium flex items-center gap-1">
                        <CheckCircle size={14} />
                        Verified by {review?.doctorName || 'Doctor'} on {new Date(review?.verifiedAt).toLocaleDateString('en-IN')}
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => setEditing(!editing)}
                          className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium text-sm flex items-center transition-colors"
                        >
                          <Edit3 size={15} className="mr-2" />
                          {editing ? 'Cancel' : 'Edit Summary'}
                        </button>
                        <button
                          onClick={handleConfirm}
                          disabled={confirming}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm flex items-center transition-colors disabled:bg-blue-300"
                        >
                          <CheckCircle size={15} className="mr-2" />
                          {confirming ? 'Saving...' : 'Confirm & Save'}
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Medical Timeline + Extracted Data */}
        <div className="space-y-6">
          {/* Medical Timeline */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
            <h3 className="font-bold text-gray-900 mb-4 border-b pb-2 text-sm uppercase tracking-wide">Medical Timeline</h3>
            <div className="relative border-l-2 border-gray-200 ml-3 space-y-5">
              {timelineEvents.map((event, i) => (
                <div key={i} className="relative pl-5">
                  <div className={`absolute w-3 h-3 ${event.color} rounded-full -left-[7px] top-1.5 border-2 border-white`}></div>
                  <div className="text-xs text-gray-400 font-bold mb-0.5">{event.date}</div>
                  <div className={`text-sm font-medium ${event.today ? 'text-green-700' : 'text-gray-900'}`}>{event.label}</div>
                  {event.sublabel && <div className="text-xs text-gray-500 mt-0.5">{event.sublabel}</div>}
                </div>
              ))}
            </div>
          </div>

          {/* Extracted Lab & Medication Data */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
            <h3 className="font-bold text-gray-900 mb-4 border-b pb-2 text-sm uppercase tracking-wide">Extracted Data</h3>
            {extractions.length > 0 ? extractions.map(ext => (
              <div key={ext._id} className="space-y-4">
                {ext.medications?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Medications</h4>
                    <ul className="text-sm text-gray-800 space-y-2">
                      {ext.medications.map((m, i) => (
                        <li key={i} className="flex justify-between bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                          <span className="font-medium">{m.name}</span>
                          <span className="text-gray-500 text-xs">{m.dose} {m.frequency}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {ext.labResults?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-2 mt-3">Lab Results</h4>
                    <ul className="text-sm text-gray-800 space-y-2">
                      {ext.labResults.map((l, i) => (
                        <li key={i} className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                          <span className="font-medium">{l.test}</span>
                          <span className="text-blue-700 font-bold text-xs">{l.value} <span className="text-gray-400 font-normal">{l.unit}</span></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )) : (
              <p className="text-sm text-gray-400">No lab or medication data extracted.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetailPage;
