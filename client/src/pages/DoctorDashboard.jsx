import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, AlertTriangle, Clock } from 'lucide-react';
import api from '../services/api';

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await api.get('/doctor/patients');
      setPatients(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patient Queue</h1>
          <p className="text-gray-500">Today's pre-consultation summaries</p>
        </div>
        <div className="relative w-64">
          <input 
            type="text" 
            placeholder="Search patient..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
      ) : patients.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-200 rounded-xl">
          <User className="mx-auto text-gray-300 w-16 h-16 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No Patients in Queue</h3>
          <p className="text-gray-500">Patients will appear here once they complete the kiosk flow.</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="px-6 py-4 font-medium">Patient ID</th>
                <th className="px-6 py-4 font-medium">Age</th>
                <th className="px-6 py-4 font-medium">Chief Complaint</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {patients.map(p => (
                <tr key={p.patientId} className={`hover:bg-gray-50 transition-colors ${p.hasRedFlags ? 'bg-red-50/30' : ''}`}>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{p.patientId}</div>
                    <div className="text-xs text-gray-500">{p.name}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{p.age}</td>
                  <td className="px-6 py-4">
                    <div className="text-gray-900 font-medium truncate max-w-xs">{p.chiefComplaint}</div>
                  </td>
                  <td className="px-6 py-4">
                    {p.status === '🚨 Priority' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                        <AlertTriangle size={12} className="mr-1" />
                        Priority
                      </span>
                    ) : p.status === 'Ready' ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        <Clock size={12} className="mr-1" />
                        In Progress
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => navigate(`/doctor/patient/${p.patientId}`)}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
