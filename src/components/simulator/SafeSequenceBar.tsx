import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, ShieldAlert, ShieldCheck, Info } from 'lucide-react';
import { Card } from '../ui/Card';

interface SafeSequenceBarProps {
  processNames: string[];
  safeSequence: number[];
  isComplete: boolean;
  isSafe: boolean | null;
  hasMultipleSequences: boolean;
  unfinishedProcesses: number[];
  summaryExplanation: string;
}

export const SafeSequenceBar: React.FC<SafeSequenceBarProps> = ({
  processNames,
  safeSequence,
  isComplete,
  isSafe,
  hasMultipleSequences,
  unfinishedProcesses,
  summaryExplanation,
}) => {
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Safe Sequence Progress
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Processes are appended as they pass Need &lt;= Work and simulate releasing resources.
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
          {safeSequence.length} / {processNames.length} Completed
        </span>
      </div>

      {/* Animated sequence blocks */}
      <div className="min-h-[64px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/70 p-4 flex flex-wrap items-center gap-2">
        {safeSequence.length === 0 ? (
          <span className="text-xs text-slate-500 dark:text-slate-400 italic">
            No process has completed yet. Advance the simulation to build the safe sequence.
          </span>
        ) : (
          <AnimatePresence>
            {safeSequence.map((procIdx, orderIdx) => {
              const isLatest = orderIdx === safeSequence.length - 1;
              return (
                <React.Fragment key={`${procIdx}-${orderIdx}`}>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg font-mono text-sm font-semibold border transition-all ${
                      isLatest
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shadow-glow-emerald'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{processNames[procIdx]}</span>
                  </motion.div>
                  {orderIdx < safeSequence.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Final Prominent Result Banner */}
      {isComplete && isSafe !== null && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-xl border p-4 sm:p-5 ${
            isSafe
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-start gap-3">
            {isSafe ? (
              <ShieldCheck className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
            )}
            <div className="space-y-2">
              <h4 className="text-base font-bold">
                {isSafe ? 'SAFE STATE' : 'UNSAFE STATE'}
              </h4>
              <p className="text-sm leading-relaxed">
                {isSafe
                  ? 'All processes can complete successfully in the identified sequence.'
                  : 'No safe completion sequence was found with the current resource configuration.'}
              </p>
              <p className="text-xs opacity-90 leading-relaxed">{summaryExplanation}</p>

              {isSafe && hasMultipleSequences && (
                <p className="text-xs flex items-center gap-1.5 font-medium pt-1">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  Multiple valid safe sequences exist for this configuration. The displayed path
                  is one valid sequence.
                </p>
              )}

              {!isSafe && unfinishedProcesses.length > 0 && (
                <p className="text-xs font-mono pt-1">
                  Remaining unfinished processes:{' '}
                  {unfinishedProcesses.map((idx) => processNames[idx]).join(', ')}
                </p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </Card>
  );
};
