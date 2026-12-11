import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Cpu, Sparkles, XCircle } from 'lucide-react';
import { ProcessStatus } from '../../algorithms/simulationTypes';

interface ProcessCardGridProps {
  processNames: string[];
  allocation: number[][];
  max: number[][];
  need: number[][];
  statuses: ProcessStatus[];
  finish: boolean[];
  currentProcessIndex: number | null;
  eligibleProcessIndices: number[];
  onSelectEligibleProcess?: (processIndex: number) => void;
  allowManualChoice?: boolean;
}

const STATUS_META: Record<
  ProcessStatus,
  { label: string; border: string; badge: string; icon: React.ReactNode }
> = {
  waiting: {
    label: 'Waiting',
    border: 'border-slate-200 dark:border-slate-800',
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  evaluating: {
    label: 'Evaluating',
    border: 'border-amber-500/60 shadow-sm',
    badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
    icon: <Cpu className="w-3.5 h-3.5 animate-pulse" />,
  },
  eligible: {
    label: 'Eligible',
    border: 'border-cyan-500/50',
    badge: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300',
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
  executing: {
    label: 'Executing & Releasing',
    border: 'border-blue-500 shadow-glow-blue',
    badge: 'bg-blue-500/20 text-blue-600 dark:text-blue-300',
    icon: <Cpu className="w-3.5 h-3.5" />,
  },
  completed: {
    label: 'Completed',
    border: 'border-emerald-500/50 bg-emerald-50/30 dark:bg-emerald-950/15',
    badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  unable: {
    label: 'Unable to Execute',
    border: 'border-rose-500/50 bg-rose-50/30 dark:bg-rose-950/15',
    badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

export const ProcessCardGrid: React.FC<ProcessCardGridProps> = ({
  processNames,
  allocation,
  max,
  need,
  statuses,
  finish,
  currentProcessIndex,
  eligibleProcessIndices,
  onSelectEligibleProcess,
  allowManualChoice = false,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
      {processNames.map((name, i) => {
        const status = statuses[i] ?? 'waiting';
        const meta = STATUS_META[status];
        const isCurrent = currentProcessIndex === i;
        const isEligible = !finish[i] && eligibleProcessIndices.includes(i);

        return (
          <motion.div
            key={name}
            layout
            initial={false}
            animate={{
              scale: isCurrent ? 1.02 : 1,
            }}
            transition={{ duration: 0.2 }}
            className={`rounded-xl border p-4 bg-white dark:bg-navy-900/90 transition-colors ${meta.border}`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white px-2 py-0.5 rounded bg-slate-100 dark:bg-navy-800">
                  {name}
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Finish: {finish[i] ? 'true' : 'false'}
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${meta.badge}`}
              >
                {meta.icon}
                {meta.label}
              </span>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between px-2 py-1 rounded bg-slate-50 dark:bg-navy-950/70">
                <span className="text-slate-500 dark:text-slate-400">Allocation</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  [{allocation[i].join(', ')}]
                </span>
              </div>
              <div className="flex items-center justify-between px-2 py-1 rounded bg-slate-50 dark:bg-navy-950/70">
                <span className="text-slate-500 dark:text-slate-400">Max</span>
                <span className="text-slate-700 dark:text-slate-300">
                  [{max[i].join(', ')}]
                </span>
              </div>
              <div
                className={`flex items-center justify-between px-2 py-1 rounded ${
                  isCurrent
                    ? 'bg-amber-500/15 ring-1 ring-amber-500/40'
                    : 'bg-slate-50 dark:bg-navy-950/70'
                }`}
              >
                <span className="text-slate-500 dark:text-slate-400">Need</span>
                <span className="font-semibold text-purple-600 dark:text-purple-400">
                  [{need[i].join(', ')}]
                </span>
              </div>
            </div>

            {allowManualChoice && isEligible && onSelectEligibleProcess && (
              <button
                type="button"
                onClick={() => onSelectEligibleProcess(i)}
                className="mt-3 w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-cyan-600/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600 hover:text-white transition-colors"
              >
                Execute {name} Next
              </button>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};

