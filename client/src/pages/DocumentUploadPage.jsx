import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, File as FileIcon, X, CheckCircle, ArrowLeft, ArrowRight, Sparkles, FolderUp, FileText, CheckCircle2 } from 'lucide-react';
import { useConsultation } from '../context/ConsultationContext';
import api from '../services/api';

const DocumentUploadPage = () => {
  const navigate = useNavigate();
  const { patient, language, t } = useConsultation();
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const isHindi = language === 'Hindi';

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
    <>
      {/* ─── Ambient Full-Screen Hospital Background ──────────────── */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/hospital_bg_ambient.jpg')`, opacity: 0.25 }}
      />
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-gradient-to-br from-blue-50/50 via-white/40 to-indigo-50/30 backdrop-blur-[0.5px]" />

      <div className="relative z-10 max-w-3xl mx-auto py-2 md:py-6 animate-fade-in-up">
        {/* Back navigation */}
        <button
          onClick={() => navigate('/history')}
          className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-slate-500 hover:text-blue-600 mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} /> {isHindi ? 'इतिहास पृष्ठ पर वापस' : 'Back to History'}
        </button>

        {/* ─── Step Indicator & Header ───────────────────────────────── */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-4 py-1.5 rounded-full text-xs font-black tracking-wider uppercase text-blue-700 mb-3 shadow-sm">
            <FolderUp size={14} className="text-blue-600" />
            <span>{isHindi ? 'चरण 3 / 4: मेडिकल दस्तावेज़' : 'Step 3 of 4: Medical Records'}</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-2">
            {t('records')}
          </h1>
          <p className="text-sm md:text-base text-slate-500 font-medium max-w-lg mx-auto">
            {t('uploadDescription')}
          </p>
        </div>

        {/* ─── Upload Dropzone Card ─────────────────────────────────── */}
        <div 
          className="w-full bg-white/92 backdrop-blur-xl border-2 border-dashed border-blue-300 hover:border-blue-500 rounded-[2.5rem] p-10 md:p-12 text-center transition-all cursor-pointer mb-8 shadow-xl shadow-blue-950/5 group"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-100 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-md">
            <Upload size={28} />
          </div>
          <p className="text-slate-900 font-black text-lg md:text-xl mb-1 tracking-tight uppercase">
            {t('dropDocument')}
          </p>
          <p className="text-xs font-medium text-slate-400 mb-6">PDF, JPG, PNG, DOCX (Max 5MB per file)</p>
          <button 
            type="button"
            className="btn-shimmer bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 hover:border-blue-600 px-7 py-3 rounded-full font-bold text-xs uppercase tracking-wider transition-all shadow-sm cursor-pointer"
          >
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
        
        {/* ─── Uploaded Files List ──────────────────────────────────── */}
        {files.length > 0 && (
          <div className="w-full mb-8 space-y-3">
            {files.map(f => (
              <div key={f.id} className="flex items-center justify-between bg-white/92 backdrop-blur-md border border-slate-200 p-4 rounded-2xl shadow-sm">
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="w-10 h-10 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                    <FileIcon size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate max-w-xs">{f.file.name}</p>
                    <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                      {f.status === 'pending' && `${(f.file.size / 1024 / 1024).toFixed(2)} MB`}
                      {f.status === 'uploaded' && (
                        <span className="text-blue-600 font-bold">{t('uploaded')}</span>
                      )}
                      {f.status === 'processing' && (
                        <span className="text-amber-600 font-bold animate-pulse">{t('processing')} (OCR)...</span>
                      )}
                      {f.status === 'done' && (
                        <span className="text-emerald-600 font-bold">{t('extracted')}</span>
                      )}
                    </p>
                  </div>
                </div>
                <div>
                  {f.status === 'done' ? (
                    <CheckCircle2 className="text-emerald-600" size={22} />
                  ) : (
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeFile(f.id); }} 
                      disabled={uploading || processing} 
                      className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <X size={20} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* ─── Action Button ────────────────────────────────────────── */}
        <div className="w-full max-w-md mx-auto">
          <button 
            onClick={processAllFiles}
            disabled={uploading || processing}
            className="btn-shimmer w-full bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white font-bold py-4 px-6 rounded-full text-xs md:text-sm tracking-wider uppercase transition-all shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{t('uploading')}</span>
              </>
            ) : processing ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{t('processing')}</span>
              </>
            ) : files.length > 0 ? (
              <>
                <span>{t('processContinue')}</span>
                <ArrowRight size={16} />
              </>
            ) : (
              <>
                <span>{t('skipContinue')}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>

      </div>
    </>
  );
};

export default DocumentUploadPage;
