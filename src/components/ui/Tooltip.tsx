import React from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  text: string;
  children?: React.ReactNode;
}

export const InfoTooltip: React.FC<TooltipProps> = ({ text, children }) => {
  return (
    <span className="relative inline-flex items-center group">
      {children ?? (
        <button
          type="button"
          aria-label={text}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      )}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs px-3 py-2 shadow-lg border border-slate-700 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-30 text-left leading-relaxed"
      >
        {text}
      </span>
    </span>
  );
};

