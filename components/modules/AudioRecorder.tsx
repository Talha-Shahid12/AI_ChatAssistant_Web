
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../commons/Button';
import { Toast, ToastType} from '../commons/Toast';

interface AudioRecorderProps {
  onRecordingComplete: (audioUrl: string) => void;
  onCancel: () => void;
  isBusy?: boolean;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, onCancel, isBusy = false }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

   // Toast state
    const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  
    const showToast = (message: string, type: ToastType = 'error') => {
      setToast({ message, type });
    };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      setTimer(0);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        onRecordingComplete(url);
        stream.getTracks().forEach(track => track.stop());
        setTimer(0);
      };

      recorder.start();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => setTimer(prev => prev + 1), 1000);
    } catch (err) {
      console.error("Microphone access denied", err);
      showToast("Please enable microphone access.", "info");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const handleCancel = () => {
    setTimer(0);
    if (timerRef.current) clearInterval(timerRef.current);
    onCancel();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center p-4 bg-slate-50 border border-slate-200 rounded-2xl shadow-inner animate-in slide-in-from-bottom-2">
      {toast && (
              <Toast 
                message={toast.message} 
                type={toast.type} 
                onClose={() => setToast(null)} 
              />
            )}
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-2.5 h-2.5 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-slate-300'}`}></div>
        <div className="text-2xl font-mono font-bold text-slate-700 tracking-tighter">
          {formatTime(timer)}
        </div>
      </div>
      
      <div className="flex space-x-3 w-full">
        {!isRecording ? (
          <Button 
            onClick={startRecording} 
            variant="danger" 
            disabled={isBusy}
            className="flex-1 rounded-xl shadow-lg shadow-red-500/10 active:scale-95 disabled:opacity-40"
          >
            <i className="fas fa-microphone mr-2"></i> {isBusy ? 'Wait...' : 'Record'}
          </Button>
        ) : (
          <Button 
            onClick={stopRecording} 
            variant="primary" 
            className="flex-1 rounded-xl shadow-lg shadow-blue-500/20 animate-pulse active:scale-95"
          >
            <i className="fas fa-stop mr-2"></i> Send Voice
          </Button>
        )}
        <Button 
          onClick={handleCancel} 
          disabled={isBusy}
          variant="ghost" 
          className="rounded-xl border border-slate-200 hover:bg-white"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};
