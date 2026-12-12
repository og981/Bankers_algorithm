import React from 'react';

export type BadgeTone = 'slate' | 'emerald' | 'rose' | 'blue' | 'amber' | 'purple';

const TONE_CLASSES: Record<BadgeTone, string> = {
  slate: 'bg-neutral-100 text-neutral-700 border-neutral-300',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  rose: 'bg-red-50 text-red-700 border-red-300',
  blue: 'bg-neutral-950 text-white border-neutral-950',
  amber: 'bg-amber-50 text-amber-800 border-amber-300',
  purple: 'bg-neutral-100 text-neutral-900 border-neutral-400',
};

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ tone = 'slate', children, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] uppercase border ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
};
