import React from 'react';
import { CheckCircle2, XCircle, Lightbulb, Terminal } from 'lucide-react';
import { SimulationStepSnapshot } from '../../algorithms/simulationTypes';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface ExplanationPanelProps {
  snapshot: SimulationStepSnapshot;
  processNames: string[];
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({
  snapshot,
  processNames,
}) => {
  const { explanation, phase, currentProcessIndex } = snapshot;

  const badgeTone =
    phase === 'complete_safe' || phase === 'evaluate_eligible_execute'
      ? 'emerald'
      : phase === 'complete_unsafe' || phase === 'evaluate_ineligible'
        ? 'rose'
        : 'blue';

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Badge tone={badgeTone}>Step {snapshot.stepIndex}</Badge>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Pass #{snapshot.passNumber}
              {currentProcessIndex !== null
                ? ` • Evaluating ${processNames[currentProcessIndex]}`
                : ''}
            </span>
          </div>
          <h3 className="mt-2 text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
            {explanation.headline}
          </h3>
        </div>
      </div>

      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        {explanation.summary}
      </p>

      {/* Element-wise Need <= Work comparisons */}
      {explanation.comparisons.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950/70 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            Element-Wise Comparison (Need &lt;= Work)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {explanation.comparisons.map((cmp) => (
              <div
                key={cmp.resourceIndex}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-mono ${
                  cmp.satisfied
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                }`}
              >
                <span>
                  {cmp.resourceName}: {cmp.need} &lt;= {cmp.work}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  {cmp.satisfied ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Yes
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" /> No
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calculation trace */}
      {explanation.formulaLines.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 p-3.5 font-mono text-xs space-y-1">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1.5">
            <Terminal className="w-3.5 h-3.5" />
            <span>Step Calculation Trace</span>
          </div>
          {explanation.formulaLines.map((line, idx) => (
            <p key={idx} className="leading-relaxed">
              {line}
            </p>
          ))}
        </div>
      )}

      {/* Educational takeaways */}
      {explanation.detailLines.length > 0 && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Why This Happens</span>
          </div>
          {explanation.detailLines.map((line, idx) => (
            <p
              key={idx}
              className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
            >
              {line}
            </p>
          ))}
        </div>
      )}
    </Card>
  );
};

