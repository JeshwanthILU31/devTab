import React, { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export default function Toast({ message, subMessage, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-3.5 bg-slate-900/95 border border-indigo-500/20 backdrop-blur-md px-4 py-3 rounded-xl shadow-[0_10px_30px_-10px_rgba(99,102,241,0.2)] animate-in slide-in-from-bottom-4 fade-in duration-300 max-w-sm">
      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
        <CheckCircle2 className="w-4.5 h-4.5" />
      </div>
      <div className="flex-1 min-w-0 pr-2">
        <p className="text-xs font-bold text-white tracking-wide">{message}</p>
        {subMessage && (
          <p className="text-[10px] text-slate-400 mt-0.5 truncate">{subMessage}</p>
        )}
      </div>
      <button 
        onClick={onClose}
        className="text-slate-500 hover:text-slate-200 transition-colors p-1 hover:bg-slate-800 rounded-lg cursor-pointer shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
