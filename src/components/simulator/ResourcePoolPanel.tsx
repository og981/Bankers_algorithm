import React from 'react';
import { motion } from 'framer-motion';
import { Database, ArrowUpRight } from 'lucide-react';
import { resolveResourceVectors } from '../../algorithms/matrixValidation';
import { SystemConfig } from '../../algorithms/simulationTypes';

interface ResourcePoolPanelProps {
  config: SystemConfig;
  currentWork: number[];
  releasedAllocation: number[] | null;
  releasedByProcessName: string | null;
}

export const ResourcePoolPanel: React.FC<ResourcePoolPanelProps> = ({
  config,
  currentWork,
  releasedAllocation,
  releasedByProcessName,
}) => {
  const { totalAllocated, computedAvailable, impliedTotal } =
    resolveResourceVectors(config);

  return (
    <div className="space-y-3">
      {releasedAllocation && releasedByProcessName && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2 font-mono"
        >
          <ArrowUpRight className="w-4 h-4 shrink-0" />
          <span>
            {releasedByProcessName} simulated release: +[{releasedAllocation.join(', ')}] returned
            to Work!
          </span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {config.resourceNames.map((resName, j) => {
          const total = impliedTotal[j];
          const workVal = currentWork[j] ?? 0;
          const initialAvail = computedAvailable[j] ?? 0;
          const stillHeld = Math.max(0, total - workVal);
          const releasedDelta = Math.max(0, workVal - initialAvail);

          // Cap visual blocks to 24 dots per resource so large numbers remain clean
          const maxDots = 24;
          const displayTotal = Math.min(total, maxDots);
          const availDots =
            total > 0 ? Math.round((Math.min(workVal, total) / total) * displayTotal) : 0;

          return (
            <div
              key={resName}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900/90 p-3.5"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-blue-500" />
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    Resource {resName}
                  </span>
                </div>
                <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  Work = {workVal}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-mono mb-2.5">
                <div className="rounded bg-slate-100 dark:bg-navy-950/70 py-1 px-1">
                  <span className="block text-slate-500 dark:text-slate-400">Total</span>
                  <span className="font-semibold">{total}</span>
                </div>
                <div className="rounded bg-slate-100 dark:bg-navy-950/70 py-1 px-1">
                  <span className="block text-slate-500 dark:text-slate-400">Held</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    {stillHeld}
                  </span>
                </div>
                <div className="rounded bg-slate-100 dark:bg-navy-950/70 py-1 px-1">
                  <span className="block text-slate-500 dark:text-slate-400">Init Avail</span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {initialAvail}
                  </span>
                </div>
              </div>

              {/* Visual unit blocks */}
              <div className="flex flex-wrap gap-1 min-h-[18px]" aria-hidden="true">
                {Array.from({ length: displayTotal }, (_, idx) => {
                  const isWorkUnit = idx < availDots;
                  return (
                    <motion.span
                      key={idx}
                      layout
                      className={`w-2.5 h-2.5 rounded-sm ${
                        isWorkUnit
                          ? 'bg-emerald-500'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    />
                  );
                })}
                {total > maxDots && (
                  <span className="text-[10px] font-mono text-slate-400 ml-1">
                    +{total - maxDots}
                  </span>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                <span>Orig Alloc: {totalAllocated[j]}</span>
                {releasedDelta > 0 && (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    +{releasedDelta} simulated release
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

