import React from 'react';
import { useToast } from '../../context/ToastContext';

export const ToastNotification: React.FC = () => {
  const { toast } = useToast();
  if (!toast.visible) return null;

  const icon =
    toast.tone === 'error'
      ? 'error'
      : toast.tone === 'warning'
      ? 'warning'
      : toast.tone === 'info'
      ? 'info'
      : 'check_circle';

  const iconColor =
    toast.tone === 'error'
      ? 'text-dark-error'
      : toast.tone === 'warning'
      ? 'text-indigo-bright'
      : toast.tone === 'info'
      ? 'text-apple-blue-bright'
      : 'text-mint-soft';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 lg:right-6 z-50 px-gutter-lg py-gutter-sm rounded-full bg-redesign-dark-surface text-redesign-dark-on-surface border border-redesign-dark-border flex items-center gap-gutter-sm shadow-lg max-w-[90vw]"
    >
      <span className={`material-symbols-outlined text-title-md shrink-0 ${iconColor}`} aria-hidden="true">
        {icon}
      </span>
      <span className="font-label text-label-sm whitespace-nowrap truncate">{toast.message}</span>
    </div>
  );
};
