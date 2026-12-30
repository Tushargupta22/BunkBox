import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

type ToastTone = 'success' | 'info' | 'warning' | 'error';

interface ToastState {
  message: string;
  tone: ToastTone;
  visible: boolean;
}

interface ToastContextType {
  toast: ToastState;
  showToast: (message: string, tone?: ToastTone) => void;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastState>({ message: '', tone: 'success', visible: false });
  const timerRef = useRef<number | null>(null);

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  const showToast = useCallback((message: string, tone: ToastTone = 'success') => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setToast({ message, tone, visible: true });
    timerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
      timerRef.current = null;
    }, 2400);
  }, []);

  return (
    <ToastContext.Provider value={{ toast, showToast, hideToast }}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
};
