
import React, { useRef, useState, useEffect } from 'react';
import { Button } from '../commons/Button';
import { Toast, ToastType} from '../commons/Toast';

interface CameraCaptureProps {
  onCapture: (imageUrl: string) => void;
  onCancel: () => void;
  isSelfieMode?: boolean;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onCancel, isSelfieMode = true }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isFaceCentered, setIsFaceCentered] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
// Toast state
    const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  
    const showToast = (message: string, type: ToastType = 'error') => {
      setToast({ message, type });
    };
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
        track.enabled = false;
      });
      setStream(null);
    }
  };

  useEffect(() => {
    const startCamera = async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: isSelfieMode ? 'user' : 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          } 
        });
        setStream(s);
        if (videoRef.current) videoRef.current.srcObject = s;
      } catch (err) {
        console.error("Camera access denied", err);
        showToast("Please enable camera access.", "info");
        onCancel();
      }
    };
    startCamera();
    return () => stopCamera();
  }, []);

  useEffect(() => {
    if (!isSelfieMode || !stream) return;
    const simulationInterval = setInterval(() => {
      const luckyDetection = Math.random() > 0.8; 
      if (luckyDetection && !isFaceCentered && countdown === null) {
        setIsFaceCentered(true);
        setCountdown(3);
      }
    }, 2000);
    return () => clearInterval(simulationInterval);
  }, [stream, isSelfieMode, isFaceCentered, countdown]);

  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      capture();
    }
  }, [countdown]);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        if (isSelfieMode) {
          ctx.translate(canvasRef.current.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
        stopCamera(); // CRITICAL: Stop camera immediately after capture
        onCapture(dataUrl);
      }
    }
  };

  const handleCancel = () => {
    stopCamera();
    onCancel();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950 flex flex-col items-center justify-center p-4">
      {toast && (
                    <Toast 
                      message={toast.message} 
                      type={toast.type} 
                      onClose={() => setToast(null)} 
                    />
                  )}
      <div className="relative w-full max-w-2xl aspect-[3/4] md:aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className={`w-full h-full object-cover ${isSelfieMode ? 'scale-x-[-1]' : ''}`}
        />
        
        {isSelfieMode && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className={`w-64 h-80 border-2 rounded-[100px] transition-all duration-500 ${isFaceCentered ? 'border-green-500 bg-green-500/10 shadow-[0_0_30px_rgba(34,197,94,0.4)]' : 'border-white/30 bg-white/5'}`}>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center">
                {!isFaceCentered ? (
                  <p className="text-white font-bold text-sm bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm uppercase tracking-widest">Center Face</p>
                ) : (
                  <div className="flex flex-col items-center">
                    <i className="fas fa-check-circle text-green-500 text-4xl mb-2"></i>
                    <p className="text-green-500 font-black text-xl bg-black/60 px-4 py-2 rounded-2xl">LOCKED</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {countdown !== null && countdown > 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
            <span className="text-9xl font-black text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.5)] animate-ping">
              {countdown}
            </span>
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>
      
      <div className="mt-8 flex items-center gap-6">
        <Button onClick={handleCancel} variant="ghost" className="text-white hover:bg-white/10">
          <i className="fas fa-times mr-2"></i> Cancel
        </Button>
        
        <button 
          onClick={capture} 
          className="group relative w-20 h-20 rounded-full border-4 border-white flex items-center justify-center transition-all hover:scale-110 active:scale-90"
        >
          <div className="w-16 h-16 bg-white rounded-full transition-all group-hover:bg-blue-100 group-active:scale-75"></div>
          <i className="fas fa-camera absolute text-slate-900 text-xl"></i>
        </button>
      </div>
    </div>
  );
};
