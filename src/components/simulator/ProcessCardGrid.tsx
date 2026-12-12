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
    border: 'border-neutral-200',
    badge: 'bg-neutral-100 text-neutral-700 border border-neutral-300',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  evaluating: {
    label: 'Evaluating',
    border: 'border-amber-500 border-2',
    badge: 'bg-amber-50 text-amber-800 border border-amber-300',
    icon: <Cpu className="w-3.5 h-3.5 animate-pulse" />,
  },
  eligible: {
    label: 'Eligible',
    border: 'border-neutral-950',
    badge: 'bg-neutral-100 text-neutral-900 border border-neutral-400',
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
  executing: {
    label: 'Executing & Releasing',
    border: 'border-neutral-950 border-2',
    badge: 'bg-neutral-950 text-white border border-neutral-950',
    icon: <Cpu className="w-3.5 h-3.5" />,
  },
  completed: {
    label: 'Completed',
    border: 'border-emerald-500 bg-emerald-50/40',
    badge: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  unable: {
    label: 'Unable to Execute',
    border: 'border-red-400 bg-red-50/40',
    badge: 'bg-red-50 text-red-700 border border-red-300',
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
              scale: isCurrent ? 1.01 : 1,
            }}
            transition={{ duration: 0.16 }}
            className={`border p-4 bg-white transition-colors ${meta.border}`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-neutral-950 px-2 py-0.5 bg-neutral-100 border border-neutral-300">
                  {name}
                </span>
                <span className="text-[11px] font-mono text-neutral-500">
                  Finish: {finish[i] ? 'true' : 'false'}
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${meta.badge}`}
              >
                {meta.icon}
                {meta.label}
              </span>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#FAFAF8] border border-neutral-200">
                <span className="text-neutral-500">Allocation</span>
                <span className="font-semibold text-neutral-950">
                  [{allocation[i].join(', ')}]
                </span>
              </div>
              <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#FAFAF8] border border-neutral-200">
                <span className="text-neutral-500">Max</span>
                <span className="text-neutral-700">
                  [{max[i].join(', ')}]
                </span>
              </div>
              <div
                className={`flex items-center justify-between px-2.5 py-1.5 border ${
                  isCurrent
                    ? 'bg-amber-50 border-amber-400'
                    : 'bg-[#FAFAF8] border-neutral-200'
                }`}
              >
                <span className="text-neutral-500">Need</span>
                <span className="font-semibold text-[#DC2626]">
                  [{need[i].join(', ')}]
                </span>
              </div>
            </div>

            {allowManualChoice && isEligible && onSelectEligibleProcess && (
              <button
                type="button"
                onClick={() => onSelectEligibleProcess(i)}
                className="mt-3 w-full py-1.5 px-2.5 text-xs font-semibold bg-neutral-950 text-white border border-neutral-950 hover:bg-[#DC2626] hover:border-[#DC2626] transition-colors"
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
