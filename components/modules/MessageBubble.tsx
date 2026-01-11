
import React, { useState } from 'react';
import { ChatMessage, MessageSender, MessageType } from '../../types/chat.types';

interface MessageBubbleProps {
  message: ChatMessage;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isAssistant = message.role === MessageSender.ASSISTANT;
  const [currentTime, setCurrentTime] = useState<string>("0:00");
  const [totalDuration, setTotalDuration] = useState<string>("0:00");
  
  const isAudioUrl = (url: string) => {
    return /\.(mp3|wav|ogg|m4a|aac|raw)$/i.test(url) || (url.includes('upload') && !/\.(jpg|jpeg|png|webp|gif)$/i.test(url));
  };

  const isImageUrl = (url: string) => {
    return /\.(jpg|jpeg|png|webp|gif)$/i.test(url) || url.startsWith('data:image');
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleMetadata = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    setTotalDuration(formatTime(e.currentTarget.duration));
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLAudioElement>) => {
    setCurrentTime(formatTime(e.currentTarget.currentTime));
  };

  const renderContent = () => {
    const { type, content } = message;

    if (type === MessageType.TEXT) {
      return <p className="text-sm leading-relaxed font-medium whitespace-pre-wrap">{content}</p>;
    }

    if (type === MessageType.IMAGE || isImageUrl(content)) {
      return (
        <div className="py-1">
          <img 
            src={content} 
            alt="Verification media" 
            className="rounded-xl max-h-60 w-full object-cover border border-black/5 shadow-sm"
            loading="lazy"
          />
        </div>
      );
    }

    if (type === MessageType.AUDIO || isAudioUrl(content)) {
      return (
        <div className="flex flex-col gap-2 py-1 min-w-[200px] sm:min-w-[240px]">
          <div className={`flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-widest opacity-80 ${isAssistant ? 'text-slate-500' : 'text-blue-100'}`}>
            <span className="flex items-center gap-1.5">
              <i className="fas fa-waveform animate-pulse"></i> Voice Memo
            </span>
            <span>{currentTime} / {totalDuration}</span>
          </div>
          <audio 
            controls 
            controlsList="nodownload"
            onLoadedMetadata={handleMetadata}
            onTimeUpdate={handleTimeUpdate}
            className={`h-10 w-full filter brightness-110 ${!isAssistant ? 'invert' : ''}`}
          >
            <source src={content} />
            Your browser does not support audio.
          </audio>
        </div>
      );
    }

    return <p className="text-sm italic opacity-70">Unsupported media format</p>;
  };

  return (
    <div className={`flex w-full mb-4 ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      <div className={`relative max-w-[85%] sm:max-w-[80%] rounded-2xl px-4 py-3 shadow-sm transition-all animate-in fade-in slide-in-from-bottom-1 duration-300 ${
        isAssistant 
          ? 'bg-white text-slate-800 rounded-bl-none border border-slate-200' 
          : 'bg-blue-600 text-white rounded-br-none shadow-lg shadow-blue-500/20'
      }`}>
        {renderContent()}
        
        <div className={`text-[9px] mt-1.5 font-bold uppercase tracking-tighter flex items-center gap-1 ${
          isAssistant ? 'text-slate-400' : 'text-blue-200'
        }`}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {!isAssistant && <i className="fas fa-check-double text-[7px] ml-1"></i>}
        </div>
      </div>
    </div>
  );
};
