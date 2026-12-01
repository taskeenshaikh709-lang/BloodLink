import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Toast = () => {
  const { toast, dismissToast } = useApp();

  if (!toast) return null;

  const config = {
    success: {
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />,
      style:
        'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-slate-900/95 text-emerald-950 dark:text-emerald-200 shadow-lg'
    },
    error: {
      icon: <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />,
      style:
        'border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-slate-900/95 text-red-950 dark:text-red-200 shadow-lg'
    },
    info: {
      icon: <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />,
      style:
        'border-blue-300 dark:border-blue-500/40 bg-blue-50 dark:bg-slate-900/95 text-blue-950 dark:text-blue-200 shadow-lg'
    }
  };

  const currentConfig = config[toast.type] || config.info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 sm:max-w-sm sm:w-full animate-fade-in-up"
    >
      <div className={`p-4 rounded-2xl border flex items-start space-x-3 backdrop-blur-md ${currentConfig.style}`}>
        {currentConfig.icon}
        <div className="flex-1 text-xs font-semibold leading-relaxed">
          {toast.message}
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 p-1 rounded-md transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
