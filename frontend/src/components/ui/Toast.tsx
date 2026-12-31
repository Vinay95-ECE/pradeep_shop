import React, { useEffect, useState } from 'react';
import { cn } from '../../utils/cn';
import { X } from 'lucide-react';

export interface ToastProps {
  id: string;
  title?: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  duration?: number; // ms before auto dismiss
  onClose: (id: string) => void;
}

const typeColors: Record<NonNullable<ToastProps['type']>, string> = {
  info: 'bg-medical-500 text-white',
  success: 'bg-green-500 text-white',
  warning: 'bg-amber-500 text-white',
  error: 'bg-red-600 text-white',
};

export const Toast: React.FC<ToastProps> = ({ id, title, message, type = 'info', duration = 5000, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  return (
    <div className={cn('flex items-start p-4 rounded-lg shadow-lg space-x-3', typeColors[type])} role="alert">
      <div className="flex-1">
        {title && <h4 className="font-semibold mb-1">{title}</h4>}
        <p className="text-sm">{message}</p>
      </div>
      <button onClick={() => onClose(id)} className="p-1 hover:opacity-80">
        <X size={16} />
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  // Expose a global function for easy usage (could be replaced by a proper store later)
  useEffect(() => {
    // @ts-ignore attach to window for demo purposes
    window.addToast = (toast: Omit<ToastProps, 'id' | 'onClose'>) => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { ...toast, id, onClose: removeToast }]);
    };
    // Cleanup
    return () => {
      // @ts-ignore
      delete window.addToast;
    };
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="fixed bottom-4 right-4 flex flex-col gap-2 max-w-sm z-50">
      {toasts.map((t) => (
        <Toast key={t.id} {...t} />
      ))}
    </div>
  );
};

export default ToastContainer;
