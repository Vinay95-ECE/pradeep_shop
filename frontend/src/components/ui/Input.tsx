import React from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  className?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className, ...rest }) => {
  const base = 'w-full rounded-md border border-gray-300 bg-white/30 backdrop-blur-sm px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent transition-colors disabled:opacity-50';

  return (
    <div className={cn('space-y-1', className)}>
      {label && <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">{label}</label>}
      <input className={cn(base, error && 'border-red-500 focus:ring-red-500')} {...rest} />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
};
