
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, ChatStep, MessageSender, MessageType } from './types/chat.types';
import { api } from './services/api';
import { CameraCapture } from './components/modules/CameraCapture';
import { ChatWindow } from './components/windows/ChatWindow';
import { LandingTemplate } from './components/templates/LandingTemplate';
import { useScrollToBottom } from './hooks/useScrollToBottom';
import { Button } from './components/commons/Button';
import { Toast, ToastType } from './components/commons/Toast';

const App: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentStep, setCurrentStep] = useState<ChatStep>(ChatStep.FIRST_NAME);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showRecorder, setShowRecorder] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [pendingMedia, setPendingMedia] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type });
  };
  
  const scrollRef = useRef<HTMLDivElement>(null);
  useScrollToBottom(scrollRef, messages);

  const initializeSession = async (existingId?: string | null) => {
    setIsLoaded(false);
    try {
      let session;
      if (existingId) {
        try {
          session = await api.getSession(existingId);
        } catch (e) {
          session = await api.createSession();
        }
      } else {
        session = await api.createSession();
      }

      const finalId = session.sessionId;
      setSessionId(finalId);
      localStorage.setItem('active_session_id', finalId);
      
      const newUrl = `${window.location.pathname}?sessionId=${finalId}`;
      window.history.replaceState({}, '', newUrl);

      setMessages(session.messages);
      setCurrentStep(session.currentStep);
    } catch (err) {
      console.error("Critical: Session Initialization Failed", err);
      showToast("Identity system failure. Retrying...", "error");
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('sessionId') || localStorage.getItem('active_session_id');
    initializeSession(id);
  }, []);

  const handleReset = async () => {
    if (window.confirm("Start a new verification session? All current progress will be reset.")) {
      localStorage.removeItem('active_session_id');
      setInputText('');
      setPendingMedia(null);
      setShowCamera(false);
      setShowRecorder(false);
      await initializeSession(null);
      showToast("Session reset successfully", "success");
    }
  };

  const handleConfirmMedia = async () => {
    if (!pendingMedia) return;
    const localUrl = pendingMedia;
    setPendingMedia(null);
    setIsUploading(true);
    
    try {
      if (currentStep === ChatStep.COMPLETE) {
        await processMockTurn(MessageType.IMAGE, localUrl);
        return;
      }

      let uploadType: 'ID_DOCUMENT' | 'SELFIE' | 'AUDIO' = 'ID_DOCUMENT';
      if (currentStep === ChatStep.TAKE_SELFIE) uploadType = 'SELFIE';
      
      const remoteUrl = await api.uploadMedia(sessionId, localUrl, uploadType);
      setIsScanning(true);
      await new Promise(resolve => setTimeout(resolve, 2000));
      setIsScanning(false);
      await processSend(MessageType.IMAGE, remoteUrl);
    } catch (error) {
      console.error("Media workflow failed:", error);
      showToast("Verification server error. Your record was reset. Please try again.", "error");
      setShowRecorder(false);
    } finally {
      setIsUploading(false);
      setIsScanning(false);
    }
  };

  const processMockTurn = async (type: MessageType, content: string) => {
    setIsTyping(true);
    setInputText('');
    setShowRecorder(false);
    
    // Add user message locally
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: MessageSender.USER,
      type: type,
      content: content,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMsg]);
    
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const assistantMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: MessageSender.ASSISTANT,
      type: MessageType.TEXT,
      content: "I am here to help you.",
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, assistantMsg]);
    setIsTyping(false);
  };

  
  const processSend = async (type: MessageType, content: string) => {
    setIsTyping(true);
    setInputText('');
    setShowRecorder(false);
    try {
        const updatedSession = await api.sendMessage(sessionId, type, content);
        setMessages(updatedSession.messages);
        setCurrentStep(updatedSession.currentStep);
    } catch (error) {
        console.error("Message delivery failed:", error);
        if (error instanceof Error && error.message.includes("at least 2")) {
                showToast("Field should contain at least 2 characters.", "error");
        }
        else {
          showToast((error instanceof Error ? error.message : "Message sending failed. Please try again."), "error");
        }
    } finally {
        setIsTyping(false);
    }
  };

  const handleSend = async (type: MessageType, content: string) => {
    // If complete, use mock logic for everything
    if (currentStep === ChatStep.COMPLETE) {
      await processMockTurn(type, content);
      return;
    }

    if (type === MessageType.TEXT) {
      if (!content.trim()) return;
      await processSend(type, content);
      return;
    }

    if (type === MessageType.AUDIO) {
      try {
        setIsUploading(true);
        const remoteUrl = await api.uploadMedia(sessionId, content, 'AUDIO');
        await processSend(MessageType.AUDIO, remoteUrl);
      } catch (error) {
        console.error("Audio pipeline failed:", error);
        showToast("Audio recording could not be processed. Please try again.", "error");
        setShowRecorder(false);
      } finally {
        setIsUploading(false);
      }
      return;
    }

    if (type === MessageType.IMAGE) {
      setPendingMedia(content);
    }
  };

  if (!isLoaded) return (
    <div className="flex h-screen items-center justify-center bg-slate-900">
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-500/20 rounded-full"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <div className="text-center">
          <p className="text-white font-black text-[10px] tracking-[0.3em] uppercase mb-1">Secure Core Loading</p>
          <p className="text-slate-500 text-[9px] font-bold uppercase animate-pulse">Initializing Neural Link</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-slate-900 overflow-hidden font-sans">
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      <LandingTemplate />

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-8 right-8 z-50 w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 transform active:scale-90 group ${isOpen ? 'bg-slate-700 rotate-90' : 'bg-blue-600 hover:bg-blue-500 hover:scale-110 shadow-blue-500/40'}`}
      >
        <i className={`fas ${isOpen ? 'fa-times' : 'fa-comment-dots'} text-2xl text-white group-hover:scale-110 transition-transform`}></i>
      </button>

      {isOpen && (
        <ChatWindow 
          messages={messages}
          isTyping={isTyping}
          isUploading={isUploading}
          isScanning={isScanning}
          currentStep={currentStep}
          inputText={inputText}
          setInputText={setInputText}
          showRecorder={showRecorder}
          setShowRecorder={setShowRecorder}
          setShowCamera={setShowCamera}
          handleSend={handleSend}
          handleReset={handleReset}
          scrollRef={scrollRef}
        />
      )}

      {pendingMedia && (
        <div className="fixed inset-0 z-[70] bg-slate-950/98 backdrop-blur-2xl flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-300">
          <div className="mb-8 text-center">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-4 shadow-lg shadow-blue-600/30">
              <i className="fas fa-fingerprint text-xl"></i>
            </div>
            <h2 className="text-white text-2xl font-black tracking-tight mb-2 uppercase">Biometric Verification</h2>
            <p className="text-slate-400 text-sm font-medium">Verify your {currentStep === ChatStep.UPLOAD_ID ? 'ID Document' : 'Selfie'} for the secure vault.</p>
          </div>
          
          <div className="relative w-full max-w-sm aspect-[3/4] rounded-[2.5rem] overflow-hidden border-4 border-white/5 shadow-[0_0_80px_rgba(0,0,0,0.8)] bg-slate-800">
            <img src={pendingMedia} className="w-full h-full object-cover" alt="Review capture" />
            {(isUploading || isScanning) && (
              <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center gap-6 p-8 text-center">
                <div className="relative w-24 h-24">
                   <div className="absolute inset-0 border-4 border-blue-500/10 rounded-full"></div>
                   <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <div>
                  <p className="text-white font-black text-xs tracking-[0.2em] uppercase mb-2">
                    {isScanning ? 'Processing Biometrics' : 'Syncing with Vault'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-10 flex gap-4 w-full max-w-sm">
            <Button 
              onClick={() => setPendingMedia(null)} 
              disabled={isUploading || isScanning}
              variant="secondary" 
              className="flex-1 py-4 rounded-2xl bg-white/5 text-white hover:bg-white/10 border border-white/10 backdrop-blur-md transition-all active:scale-95 disabled:opacity-50"
            >
              <i className="fas fa-undo-alt mr-2 text-xs"></i> RETAKE
            </Button>
            <Button 
              onClick={handleConfirmMedia} 
              disabled={isUploading || isScanning}
              className="flex-1 py-4 rounded-2xl bg-blue-600 text-white font-bold shadow-2xl shadow-blue-600/30 hover:bg-blue-500 transition-all active:scale-95 disabled:opacity-50"
            >
              <i className="fas fa-shield-check mr-2 text-xs"></i> CONFIRM
            </Button>
          </div>
        </div>
      )}

      {showCamera && (
        <CameraCapture 
          isSelfieMode={currentStep === ChatStep.TAKE_SELFIE}
          onCapture={(url) => { setShowCamera(false); setPendingMedia(url); }} 
          onCancel={() => setShowCamera(false)} 
        />
      )}
    </div>
  );
};

export default App;
