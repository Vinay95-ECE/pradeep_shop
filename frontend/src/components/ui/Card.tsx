import React from 'react';
import { cn } from '../../utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  hoverEffect?: boolean;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ className, hoverEffect = false, children, ...rest }) => {
  const base =
    'rounded-xl p-4 bg-slate-900/70 backdrop-blur-md shadow-lg border border-slate-800/80';
  const hover = hoverEffect
    ? 'transition-all duration-200 hover:border-cyan-500/40 hover:shadow-cyan-500/10'
    : '';
  return (
    <div className={cn(base, hover, className)} {...rest}>
      {children}
    </div>
  );
};
