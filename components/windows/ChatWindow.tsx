
import React from 'react';
import { ChatMessage, ChatStep, MessageType } from '../../types/chat.types';
import { MessageBubble } from '../modules/MessageBubble';
import { AudioRecorder } from '../modules/AudioRecorder';

interface ChatWindowProps {
  messages: ChatMessage[];
  isTyping: boolean;
  isScanning: boolean;
  currentStep: ChatStep;
  inputText: string;
  setInputText: (val: string) => void;
  showRecorder: boolean;
  setShowRecorder: (val: boolean) => void;
  setShowCamera: (val: boolean) => void;
  handleSend: (type: MessageType, content: string) => void;
  handleReset: () => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  isUploading?: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages, isTyping, isScanning, currentStep,
  inputText, setInputText, showRecorder, setShowRecorder,
  setShowCamera, handleSend, handleReset, scrollRef, isUploading = false
}) => {
  const isNameStep = currentStep === ChatStep.FIRST_NAME || currentStep === ChatStep.LAST_NAME;
  const isIDStep = currentStep === ChatStep.UPLOAD_ID;
  const isSelfieStep = currentStep === ChatStep.TAKE_SELFIE;
  const isComplete = currentStep === ChatStep.COMPLETE;

  const isBusy = isTyping || isUploading || isScanning;
  const canUseText = (isNameStep || isComplete) && !isBusy;
  const canUseAudio = (isNameStep || isComplete) && !isBusy;
  const canUseUpload = (isIDStep || isComplete) && !isBusy;
  const canUseCamera = (isIDStep || isSelfieStep || isComplete) && !isBusy;

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => handleSend(MessageType.IMAGE, reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed bottom-28 right-4 md:right-8 z-40 w-[92vw] md:w-[420px] h-[75vh] max-h-[650px] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-in slide-in-from-bottom-5 duration-300">
      <header className="bg-white border-b border-slate-100 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <i className="fas fa-robot text-lg"></i>
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Identity Assistant</h3>
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${isComplete ? 'bg-green-500' : 'bg-blue-400 animate-pulse'}`}></span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                {isBusy ? 'Processing...' : isComplete ? 'Session Active' : 'Secure Session'}
              </span>
            </div>
          </div>
        </div>
        <button 
          onClick={handleReset}
          disabled={isBusy}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-red-500 transition-all disabled:opacity-20"
          title="Reset Session"
        >
          <i className="fas fa-sync-alt text-sm"></i>
        </button>
      </header>

      <div className="flex-1 relative overflow-hidden">
        {/* Main Chat Scroll Area */}
        <main ref={scrollRef} className="absolute inset-0 overflow-y-auto p-4 bg-slate-50/50 space-y-4 no-scrollbar scroll-smooth">
          {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl px-4 py-3 border border-slate-100 shadow-sm">
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0s]"></div>
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            </div>
          )}
          {/* Invisible padding to prevent messages from being cut off at bottom */}
          <div className="h-4"></div>
        </main>

        {/* Floating Scan Overlay (No longer pushes layout) */}
        {isScanning && (
          <div className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex flex-col items-center justify-center animate-in fade-in duration-500">
            <div className="relative w-40 h-40 border-2 border-blue-400/50 rounded-2xl overflow-hidden shadow-2xl bg-slate-800/90 flex flex-col items-center justify-center">
              <div className="absolute w-full h-1 bg-blue-400 shadow-[0_0_15px_rgba(59,130,246,1)] animate-[scan_2s_infinite]"></div>
              <i className={`fas ${currentStep === ChatStep.UPLOAD_ID ? 'fa-id-card' : 'fa-user-check'} text-4xl text-blue-300 animate-pulse`}></i>
              <p className="mt-3 text-white font-black text-[9px] tracking-[0.2em] uppercase opacity-70">
                Analyzing
              </p>
            </div>
          </div>
        )}
      </div>

      <footer className="p-4 bg-white border-t border-slate-100">
        {showRecorder ? (
          <AudioRecorder 
            isBusy={isBusy}
            onRecordingComplete={url => handleSend(MessageType.AUDIO, url)} 
            onCancel={() => setShowRecorder(false)} 
          />
        ) : (
          <div className="flex items-center gap-2">
            <div className={`flex bg-slate-100 p-1 rounded-xl items-center border border-slate-200/50 shadow-inner ${isBusy ? 'opacity-50 pointer-events-none' : ''}`}>
              <label className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all ${!canUseUpload ? 'opacity-20 cursor-not-allowed grayscale pointer-events-none' : 'cursor-pointer hover:bg-white text-slate-500 hover:text-blue-600 shadow-sm'}`}>
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*" 
                  disabled={!canUseUpload || isBusy} 
                  onChange={onFileChange} 
                />
                <i className="fas fa-paperclip text-sm"></i>
              </label>

              <button 
                type="button"
                onClick={() => setShowCamera(true)}
                disabled={!canUseCamera || isBusy}
                className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all ${!canUseCamera ? 'opacity-20 cursor-not-allowed grayscale' : 'cursor-pointer hover:bg-white text-slate-500 hover:text-blue-600 shadow-sm'}`}
              >
                <i className="fas fa-camera text-sm"></i>
              </button>

              <button 
                type="button"
                onClick={() => setShowRecorder(true)}
                disabled={!canUseAudio || isBusy}
                className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all ${!canUseAudio ? 'opacity-20 cursor-not-allowed grayscale' : 'cursor-pointer hover:bg-white text-slate-500 hover:text-blue-600 shadow-sm'}`}
              >
                <i className="fas fa-microphone text-sm"></i>
              </button>
            </div>

            <div className="flex-1 relative">
              <input 
                type="text" 
                value={inputText}
                disabled={!canUseText || isBusy}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && canUseText && handleSend(MessageType.TEXT, inputText)}
                placeholder={isBusy ? "Processing..." : "Type a message..."} 
                className="w-full bg-slate-100 border-none rounded-xl px-4 py-2.5 text-sm text-slate-900 font-medium focus:ring-2 focus:ring-blue-500/20 focus:bg-white outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-slate-400 shadow-inner"
              />
              <button 
                type="button"
                disabled={!canUseText || !inputText.trim() || isBusy}
                onClick={() => handleSend(MessageType.TEXT, inputText)}
                className="absolute right-1 top-1 w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center disabled:opacity-30 disabled:grayscale active:scale-95 transition-all shadow-lg shadow-blue-500/20"
              >
                {isBusy ? (
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <i className="fas fa-arrow-up text-xs"></i>
                )}
              </button>
            </div>
          </div>
        )}
      </footer>
      <style>{`
        @keyframes scan {
          0% { top: 0; }
          50% { top: 100%; }
          100% { top: 0; }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};
