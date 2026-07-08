'use client';

import React, { useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string;
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-[100] max-w-sm w-[90%] bg-slate-900 text-white rounded-2xl py-3.5 px-5 flex items-center gap-3.5 shadow-2xl animate-fade-in border border-slate-800">
      <div className="h-5 w-5 bg-emerald-500 rounded-full flex items-center justify-center shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5 text-white" />
      </div>
      <span className="text-xs font-bold tracking-wide leading-tight">{message}</span>
    </div>
  );
}
