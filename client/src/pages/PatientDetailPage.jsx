import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, FileText, CheckCircle, Edit3 } from 'lucide-react';
import api from '../services/api';

const PatientDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editedSummary, setEditedSummary] = useState(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    fetchDetails();
  }, [id]);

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
  if (!data || !data.patient) return <div className="text-center py-20">Patient not found</div>;

  const { patient, summary, redFlags, documents, extractions, review } = data;
  const isVerified = summary?.status === 'verified' || review?.status === 'verified';

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="flex items-center mb-6">
        <button onClick={() => navigate('/doctor')} className="mr-4 text-gray-500 hover:text-gray-900">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Patient Details</h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm flex flex-wrap gap-6 justify-between items-center">
        <div>
          <div className="text-sm text-gray-500 mb-1">Patient ID</div>
          <div className="font-semibold text-gray-900">{patient.patientId}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 mb-1">Name / Age / Gender</div>
          <div className="font-semibold text-gray-900">{patient.name} | {patient.age} | {patient.gender}</div>
        </div>
        <div>
          <div className="text-sm text-gray-500 mb-1">MediKiosk ID</div>
          <div className="font-semibold text-gray-900">{patient.patientId}</div>
        </div>
      </div>

      {redFlags && redFlags.length > 0 && (
        <div className="mb-6 space-y-3">
          {redFlags.map(rf => (
            <div key={rf._id} className="bg-red-50 border-l-4 border-red-600 p-4 rounded-r-lg flex items-start">
              <AlertTriangle className="text-red-600 mr-3 mt-0.5 flex-shrink-0" size={20} />
              <div>
                <h4 className="text-red-800 font-bold">Potential Red Flag Detected</h4>
                <p className="text-red-700 text-sm mt-1">{rf.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className={`p-4 border-b flex justify-between items-center ${isVerified ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'}`}>
              <div className="flex items-center space-x-2">
                <FileText className={isVerified ? 'text-green-600' : 'text-blue-600'} size={20} />
                <h3 className={`font-bold ${isVerified ? 'text-green-800' : 'text-blue-800'}`}>
                  Clinical Summary
                </h3>
              </div>
              <div className="text-xs font-bold uppercase tracking-wide">
                {isVerified ? (
                  <span className="flex items-center text-green-700"><CheckCircle size={14} className="mr-1" /> Physician Verified</span>
                ) : (
                  <span className="text-blue-700">AI-Generated Draft</span>
                )}
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {!summary ? (
                <p className="text-gray-500">Summary not generated yet.</p>
              ) : (
                <>
                  {Object.entries(editedSummary || {}).map(([key, val]) => (
                    <div key={key}>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </h4>
                      {editing ? (
                        <textarea
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                          rows={val && Array.isArray(val) ? val.length + 1 : 3}
                          value={Array.isArray(val) ? val.join('\\n') : val}
                          onChange={(e) => handleSummaryChange(key, Array.isArray(val) ? e.target.value.split('\\n') : e.target.value)}
                        />
                      ) : (
                        <div className="text-gray-800 text-sm whitespace-pre-line bg-gray-50 p-3 rounded-lg border border-gray-100">
                          {Array.isArray(val) ? (
                            val.length > 0 ? <ul className="list-disc pl-4 space-y-1">{val.map((v,i) => <li key={i}>{v}</li>)}</ul> : 'None'
                          ) : (
                            val || 'None'
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="pt-6 border-t border-gray-100 flex justify-end space-x-3">
                    {isVerified ? (
                      <div className="text-sm text-green-600 font-medium flex items-center">
                        Verified by {review?.doctorName || 'Demo Doctor'} on {new Date(review?.verifiedAt).toLocaleDateString()}
                      </div>
                    ) : (
                      <>
                        <button 
                          onClick={() => setEditing(!editing)}
                          className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium text-sm flex items-center transition-colors"
                        >
                          <Edit3 size={16} className="mr-2" />
                          {editing ? 'Cancel Edit' : 'Edit Summary'}
                        </button>
                        <button 
                          onClick={handleConfirm}
                          disabled={confirming}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm flex items-center transition-colors disabled:bg-blue-400"
                        >
                          <CheckCircle size={16} className="mr-2" />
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

        {/* Right Column: Timeline & Docs */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
            <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Medical Timeline</h3>
            <div className="relative border-l-2 border-gray-200 ml-3 space-y-6">
              {documents.length > 0 ? documents.map((doc, i) => (
                <div key={doc._id} className="relative pl-6">
                  <div className="absolute w-3 h-3 bg-blue-500 rounded-full -left-[7px] top-1.5 border-2 border-white"></div>
                  <div className="text-xs text-gray-400 font-bold mb-1">
                    {new Date(doc.uploadedAt).toLocaleDateString()}
                  </div>
                  <div className="text-sm font-medium text-gray-900 mb-1">{doc.fileName}</div>
                  <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded border border-gray-100">
                    {extractions.find(e => e.documentId === doc._id)?.diagnoses?.join(', ') || 'Document Processed'}
                  </div>
                </div>
              )) : (
                <div className="text-sm text-gray-500 pl-6">No previous documents found.</div>
              )}
              
              <div className="relative pl-6">
                <div className="absolute w-3 h-3 bg-green-500 rounded-full -left-[7px] top-1.5 border-2 border-white"></div>
                <div className="text-xs text-gray-400 font-bold mb-1">Today</div>
                <div className="text-sm font-medium text-gray-900">Current Consultation</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
            <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Extracted Data</h3>
            {extractions.length > 0 ? extractions.map(ext => (
              <div key={ext._id} className="space-y-4">
                {ext.medications && ext.medications.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Medications</h4>
                    <ul className="text-sm text-gray-800 space-y-1">
                      {ext.medications.map((m, i) => (
                        <li key={i} className="flex justify-between border-b border-gray-50 pb-1">
                          <span>{m.name}</span>
                          <span className="text-gray-500">{m.dose} {m.frequency}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {ext.labResults && ext.labResults.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-2 mt-4">Lab Results</h4>
                    <ul className="text-sm text-gray-800 space-y-2">
                      {ext.labResults.map((l, i) => (
                        <li key={i} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                          <span className="font-medium">{l.test}</span>
                          <span className="text-blue-700 font-bold">{l.value} <span className="text-gray-500 text-xs font-normal">{l.unit}</span></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )) : (
              <div className="text-sm text-gray-500">No extracted lab or medication data available.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetailPage;
