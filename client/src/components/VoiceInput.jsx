import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, AlertCircle, Radio } from 'lucide-react';
import api from '../services/api';

const VoiceInput = ({ transcript, onTranscriptChange, isProcessing, language = 'English' }) => {
  const hindi = language === 'Hindi';
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);

  useEffect(() => {
    return () => {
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
      setStatusMessage('Accessing Microphone...');

      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        throw new Error('Voice recording is not supported in this browser.');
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
        try {
          setIsTranscribing(true);
          setStatusMessage('Processing Voice with AI...');
          const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType || 'audio/webm' });
          if (!audioBlob.size) {
            throw new Error('The recording was empty.');
          }
          
          const formData = new FormData();
          const extension = audioBlob.type.includes('mp4') ? 'mp4' : 'webm';
          formData.append('audio', audioBlob, `recording.${extension}`);

          const res = await api.post('/ai/transcribe', formData, {
            headers: { 'Content-Type': undefined }
          });

          if (!res.data.success || !res.data.data?.transcript) {
            throw new Error(res.data.message || 'Transcription returned no text.');
          }
          onTranscriptChange(res.data.data.transcript);
          setStatusMessage('');
        } catch (err) {
          console.error('Audio upload error:', err);
          const message = err.response?.data?.message || err.message;
          setError(message || 'Failed to process voice. Please type your response instead.');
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
      setStatusMessage('Recording... Speak into your mic');
    } catch (err) {
      console.error('Microphone error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Microphone access denied. Please allow microphone permissions in your browser.');
      } else {
        setError(err.message || 'Microphone error. Please type your response instead.');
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
    <div className="w-full">
      {error && (
        <div className="mb-4 p-4 bg-amber-50 text-amber-800 text-sm rounded-2xl flex items-center border border-amber-200">
          <AlertCircle size={18} className="mr-3 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      
      <div className="flex flex-col items-center mb-8">
        <button
          onClick={toggleRecording}
          disabled={isProcessing}
          className={`w-28 h-28 rounded-full flex items-center justify-center transition-all shadow-lg ${
            isRecording 
              ? 'bg-red-500 text-white animate-pulse border-4 border-red-200' 
              : 'bg-primary text-surface hover:bg-primary-dark border-4 border-transparent'
          } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isRecording ? <Square size={40} /> : <Mic size={40} />}
        </button>

        <div className="mt-4 text-center">
          <p className="font-bold tracking-wide text-primary uppercase text-sm">
            {isRecording 
              ? hindi ? 'माइक चालू है - रोकने के लिए दबाएँ' : 'Microphone Active - Tap Square to Stop'
              : isProcessing || isTranscribing
                ? hindi ? 'प्रोसेस हो रहा है...' : 'Processing...'
                : hindi ? 'बोलने के लिए माइक दबाएँ' : 'Tap Mic to Speak'}
          </p>
          {statusMessage && (
            <p className="text-xs font-semibold text-gray-500 mt-1 flex items-center justify-center">
              <Radio size={12} className="mr-1 animate-pulse text-green-600" />
              {statusMessage}
            </p>
          )}
        </div>
      </div>

      <div className="w-full">
        <label className="block text-sm font-bold tracking-widest uppercase text-primary mb-3">{hindi ? 'या अपना जवाब लिखें' : 'Or type your response'}</label>
        <textarea
          value={transcript}
          onChange={(e) => {
            onTranscriptChange(e.target.value);
          }}
          disabled={isRecording || isTranscribing || isProcessing}
          rows={4}
          placeholder={hindi ? 'जैसे, मुझे तीन दिन से बुखार और खांसी है।' : 'E.g., I have had fever and cough for three days.'}
          className="w-full border-2 border-[#d3d0c9] bg-transparent rounded-3xl p-6 focus:outline-none focus:border-primary disabled:opacity-50 text-lg transition-colors"
        />
      </div>
    </div>
  );
};

export default VoiceInput;
