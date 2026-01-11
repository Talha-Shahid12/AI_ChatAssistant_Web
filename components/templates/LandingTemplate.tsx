
import React from 'react';

export const LandingTemplate: React.FC = () => {
  return (
    <>
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 text-center">
        <div className="mb-6 p-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl inline-block">
          <i className="fas fa-shield-halved text-5xl text-blue-400"></i>
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-white mb-4 tracking-tighter">
          SECURE<span className="text-blue-500">ID</span> CORE
        </h1>
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl font-light leading-relaxed">
          Advanced Identity Verification Protocol powered by Secure Neural Networks. 
          Please use the assistant to complete your biometric enrollment.
        </p>
        <div className="mt-10 flex gap-4">
          <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-full text-white text-sm font-medium">
            <i className="fas fa-check-circle text-green-400 mr-2"></i> Fully Encrypted
          </div>
          <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-full text-white text-sm font-medium">
            <i className="fas fa-bolt text-yellow-400 mr-2"></i> Real-time AI
          </div>
        </div>
      </div>
    </>
  );
};
