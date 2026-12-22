import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-20 right-4 z-50 flex flex-col gap-2 sm:bottom-6">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-lg backdrop-blur ${
            t.type === 'success'
              ? 'border-emerald-200 bg-emerald-50/95 text-emerald-900'
              : t.type === 'error'
              ? 'border-rose-200 bg-rose-50/95 text-rose-900'
              : 'border-slate-200 bg-white/95 text-slate-800'
          }`}
        >
          {t.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
          {t.type === 'error' && <AlertCircle className="h-4 w-4 text-rose-600" />}
          {t.type === 'info' && <Info className="h-4 w-4 text-indigo-600" />}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
};
