import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, AlertCircle, Radio, Sparkles, Volume2, AudioWaveform } from 'lucide-react';
import api from '../services/api';

const VoiceInput = ({ transcript, onTranscriptChange, isProcessing, language = 'English' }) => {
  const isHindi = language === 'Hindi';
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      mediaRecorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const getSupportedMimeType = () => {
    const mimeTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
    return mimeTypes.find((mimeType) => MediaRecorder.isTypeSupported(mimeType)) || '';
  };

  const startRecording = async () => {
    try {
      setError(null);
      setStatusMessage(isHindi ? 'माइक्रोफ़ोन चालू हो रहा है...' : 'Accessing microphone...');

      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        throw new Error(isHindi ? 'इस ब्राउज़र में वॉयस रिकॉर्डिंग समर्थित नहीं है।' : 'Voice recording is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = getSupportedMimeType();
      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        if (!isMountedRef.current) return;

        try {
          setIsTranscribing(true);
          setStatusMessage(isHindi ? 'AI आवाज़ का विश्लेषण कर रहा है...' : 'AI analyzing voice...');
          const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType || 'audio/webm' });
          if (!audioBlob.size) {
            throw new Error(isHindi ? 'रिकॉर्डिंग खाली थी।' : 'The recording was empty.');
          }
          
          const formData = new FormData();
          const extension = audioBlob.type.includes('mp4') ? 'mp4' : 'webm';
          formData.append('audio', audioBlob, `recording.${extension}`);

          const res = await api.post('/ai/transcribe', formData);

          if (!res.data.success || !res.data.data?.transcript) {
            throw new Error(res.data.message || 'Transcription returned no text.');
          }
          onTranscriptChange(res.data.data.transcript);
          setStatusMessage('');
        } catch (err) {
          console.error('Audio upload error:', err);
          const message = err.response?.data?.message || err.message;
          setError(message || (isHindi ? 'आवाज़ प्रोसेस नहीं हो सकी। कृपया लिखकर जवाब दें।' : 'Failed to process voice. Please type your response.'));
          setStatusMessage('');
        } finally {
          setIsTranscribing(false);
          stream.getTracks().forEach(track => track.stop());
          streamRef.current = null;
          mediaRecorderRef.current = null;
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setStatusMessage(isHindi ? 'माइक चालू है — खुलकर बोलें' : 'Recording... Speak naturally');
    } catch (err) {
      console.error('Microphone error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError(isHindi ? 'माइक्रोफ़ोन की अनुमति अस्वीकार कर दी गई।' : 'Microphone access denied. Please allow microphone permissions.');
      } else {
        setError(err.message || (isHindi ? 'माइक त्रुटि।' : 'Microphone error. Please type your response.'));
      }
      setStatusMessage('');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else if (!isTranscribing) {
      startRecording();
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Error Alert */}
      {error && (
        <div className="p-3.5 bg-red-50 text-red-900 text-xs rounded-2xl flex items-center border border-red-200 shadow-sm">
          <AlertCircle size={16} className="mr-2.5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* ─── Compact Voice Recording Capsule ─────────────────────── */}
      <div className={`border-2 rounded-3xl p-5 md:p-6 transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-5 ${
        isRecording 
          ? 'bg-red-50/80 border-red-500 shadow-md' 
          : isTranscribing 
            ? 'bg-blue-50/80 border-blue-400 shadow-md' 
            : 'bg-white/95 border-slate-200/90 hover:border-blue-300 shadow-sm'
      }`}>
        <div className="flex items-center gap-4">
          {/* Animated Mic Button */}
          <div className="relative">
            {isRecording && (
              <span className="absolute -inset-2 rounded-full bg-red-400 opacity-40 animate-ping" />
            )}
            <button
              onClick={toggleRecording}
              disabled={isProcessing || isTranscribing}
              className={`w-16 h-16 md:w-18 md:h-18 rounded-2xl flex items-center justify-center transition-all shadow-md relative z-10 cursor-pointer ${
                isRecording 
                  ? 'bg-red-600 text-white animate-pulse' 
                  : isTranscribing
                    ? 'bg-blue-600 text-white animate-pulse'
                    : 'bg-[#2563eb] hover:bg-[#1d4ed8] text-white hover:scale-105 active:scale-95 shadow-blue-600/30'
              } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
              title={isRecording ? 'Stop Recording' : 'Start Voice Input'}
            >
              {isRecording ? <Square size={24} /> : <Mic size={26} />}
            </button>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                isRecording ? 'bg-red-500 animate-ping' : isTranscribing ? 'bg-blue-500 animate-pulse' : 'bg-emerald-500'
              }`} />
              <h3 className="font-black text-sm uppercase tracking-wide text-slate-900">
                {isRecording 
                  ? isHindi ? 'माइक चालू है' : 'Recording in Progress' 
                  : isTranscribing
                    ? isHindi ? 'AI ट्रांसक्राइब कर रहा है' : 'Processing Voice with AI'
                    : isHindi ? 'बोलकर बताएं' : 'Voice Symptom Intake'}
              </h3>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {isRecording 
                ? isHindi ? 'रोकने के लिए लाल बटन दबाएं' : 'Tap square to finish speaking'
                : isTranscribing
                  ? isHindi ? 'कृपया प्रतीक्षा करें...' : 'Extracting clinical terms...'
                  : isHindi ? 'माइक दबाएं और अपने लक्षण हिंदी/अंग्रेजी में बोलें' : 'Tap mic and describe symptoms in English, Hindi, or Hinglish'}
            </p>
          </div>
        </div>

        {/* Live Audio Indicator / Example badge */}
        <div className="shrink-0 flex items-center gap-2">
          {isRecording ? (
            <div className="flex items-center gap-1.5 bg-red-100 text-red-700 px-3.5 py-1.5 rounded-full text-xs font-bold animate-pulse border border-red-200">
              <Radio size={14} /> {isHindi ? 'लाइव रिकॉर्डिंग' : 'Listening...'}
            </div>
          ) : (
            <span className="text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200/70 px-3.5 py-1.5 rounded-full uppercase tracking-wider">
              {isHindi ? 'हिंदी / Hinglish समर्थित' : 'Multilingual AI'}
            </span>
          )}
        </div>
      </div>

      {/* ─── Structured Text / Voice Preview Area ─────────────────── */}
      <div>
        <div className="flex justify-between items-center mb-1.5 px-1">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            {isHindi ? 'या अपना जवाब लिखें / संपादित करें' : 'Spoken Transcript / Type Response'}
          </label>
          {transcript && (
            <button
              onClick={() => onTranscriptChange('')}
              className="text-[11px] font-bold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
            >
              {isHindi ? 'साफ़ करें' : 'Clear'}
            </button>
          )}
        </div>
        <textarea
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          disabled={isRecording || isTranscribing || isProcessing}
          rows={3}
          placeholder={isHindi ? 'जैसे: मुझे तीन दिन से तेज बुखार है, खांसी भी आ रही है और सिर भारी लग रहा है...' : 'E.g., I have had a severe fever and cough for the past 3 days, feeling weak...'}
          className="w-full border-2 border-slate-200 bg-slate-50/60 rounded-2xl p-4 focus:outline-none focus:bg-white focus:border-blue-600 disabled:opacity-60 text-sm md:text-base font-medium text-slate-900 placeholder-slate-400 transition-all shadow-sm resize-none"
        />
      </div>
    </div>
  );
};

export default VoiceInput;
