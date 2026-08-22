import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, File as FileIcon, X, CheckCircle } from 'lucide-react';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';

const DocumentUploadPage = () => {
  const navigate = useNavigate();
  const { patient, t } = useConsultation();
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map(f => ({
        file: f,
        id: Math.random().toString(36).substring(7),
        status: 'pending' // pending, uploaded, processing, done
      }));
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (id) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const processAllFiles = async () => {
    if (files.length === 0) {
      navigate('/review');
      return;
    }

    setUploading(true);
    const updatedFiles = [...files];
    const patientId = patient?.patientId || 'MK-DEMO';

    try {
      // 1. Upload files
      for (let i = 0; i < updatedFiles.length; i++) {
        if (updatedFiles[i].status === 'pending') {
          const formData = new FormData();
          formData.append('file', updatedFiles[i].file);
          formData.append('patientId', patientId);
          
          const uploadRes = await api.post('/documents/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          
          updatedFiles[i].docId = uploadRes.data.data._id;
          updatedFiles[i].status = 'uploaded';
          setFiles([...updatedFiles]);
        }
      }
      
      setUploading(false);
      setProcessing(true);
      
      // 2. Process files
      for (let i = 0; i < updatedFiles.length; i++) {
        if (updatedFiles[i].status === 'uploaded' && updatedFiles[i].docId) {
          updatedFiles[i].status = 'processing';
          setFiles([...updatedFiles]);
          
          await api.post(`/documents/${updatedFiles[i].docId}/process`);
          
          updatedFiles[i].status = 'done';
          setFiles([...updatedFiles]);
        }
      }
      
      setTimeout(() => {
        navigate('/review');
      }, 1000);
      
    } catch (err) {
      console.error(err);
      setUploading(false);
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col items-center">
      <h2 className="text-4xl md:text-5xl font-black text-[#222222] mb-4 text-center tracking-tighter uppercase">{t('records')}</h2>
      <p className="text-[#222222] text-lg font-medium text-center mb-10 opacity-70">{t('uploadDescription')}</p>
      
      <div 
        className="w-full border-2 border-dashed border-[#222222] rounded-3xl p-12 text-center hover:bg-[#d3d0c9] transition-colors cursor-pointer mb-10"
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="mx-auto h-16 w-16 text-[#222222] mb-6" />
        <p className="text-[#222222] font-black text-xl mb-2 tracking-widest uppercase">{t('dropDocument')}</p>
        <p className="text-sm font-medium text-[#222222] opacity-60 mb-6">PDF, JPG, PNG, DOCX (Max 5MB)</p>
        <button className="bg-transparent border-2 border-[#222222] text-[#222222] px-8 py-3 rounded-full font-bold text-sm tracking-widest uppercase hover:bg-[#222222] hover:text-[#f4f2ef] transition-colors">
          {t('chooseFile')}
        </button>
        <input 
          type="file" 
          multiple
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept=".pdf,.jpg,.jpeg,.png,.docx"
        />
      </div>
      
      {files.length > 0 && (
        <div className="w-full mb-10 space-y-4">
          {files.map(f => (
            <div key={f.id} className="flex items-center justify-between bg-transparent border-2 border-[#222222] p-5 rounded-3xl shadow-sm">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-[#222222] text-[#f4f2ef] rounded-full">
                  <FileIcon size={24} />
                </div>
                <div>
                  <p className="text-base font-bold text-[#222222] truncate max-w-xs">{f.file.name}</p>
                  <p className="text-xs font-bold tracking-widest uppercase text-[#222222] opacity-60 mt-1">
                    {f.status === 'pending' && `${(f.file.size / 1024 / 1024).toFixed(2)} MB`}
                    {f.status === 'uploaded' && t('uploaded')}
                    {f.status === 'processing' && t('processing')}
                    {f.status === 'done' && t('extracted')}
                  </p>
                </div>
              </div>
              <div>
                {f.status === 'done' ? (
                  <CheckCircle className="text-[#222222]" size={24} />
                ) : (
                  <button onClick={(e) => { e.stopPropagation(); removeFile(f.id); }} disabled={uploading || processing} className="text-[#222222] opacity-50 hover:opacity-100 hover:text-red-600 transition-colors">
                    <X size={24} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="w-full">
        <button 
          onClick={processAllFiles}
          disabled={uploading || processing}
          className="w-full bg-[#222222] hover:bg-[#000000] disabled:bg-[#a09e99] text-[#f4f2ef] font-bold py-5 px-6 rounded-full text-sm tracking-widest uppercase transition-all shadow-md"
        >
          {uploading ? t('uploading') : processing ? t('processing') : files.length > 0 ? t('processContinue') : t('skipContinue')}
        </button>
      </div>
    </div>
  );
};

export default DocumentUploadPage;
