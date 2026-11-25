import React from 'react';

interface StatusBadgeProps {
  status: string;
  variant?: 'auto' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, variant = 'auto', size = 'sm' }) => {
  let computedVariant = variant;
  if (variant === 'auto') {
    const s = status.toLowerCase();
    if (['normal', 'available', 'completed', 'active', 'online', 'scheduled'].includes(s)) {
      computedVariant = 'success';
    } else if (['moderate load', 'high load', 'waiting', 'paused', 'reserved', 'high'].includes(s)) {
      computedVariant = 'warning';
    } else if (['capacity limit approaching', 'offline', 'maintenance', 'cancelled', 'faulted', 'emergency'].includes(s)) {
      computedVariant = 'danger';
    } else if (['charging', 'submitted'].includes(s)) {
      computedVariant = 'info';
    } else {
      computedVariant = 'neutral';
    }
  }

  const styles = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    info: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const dots = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-cyan-500',
    neutral: 'bg-slate-400',
  };

  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${styles[computedVariant]} ${sizeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[computedVariant]} animate-pulse`} />
      {status}
    </span>
  );
};
