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
          <div className="flex items-center gap-2.5">
            <Badge tone={badgeTone}>Step {snapshot.stepIndex}</Badge>
            <span className="text-xs font-mono text-neutral-500">
              Pass #{snapshot.passNumber}
              {currentProcessIndex !== null
                ? ` • Evaluating ${processNames[currentProcessIndex]}`
                : ''}
            </span>
          </div>
          <h3 className="mt-2.5 text-base sm:text-lg font-bold tracking-tight text-neutral-950">
            {explanation.headline}
          </h3>
        </div>
      </div>

      <p className="text-sm text-neutral-700 leading-relaxed">
        {explanation.summary}
      </p>

      {/* Element-wise Need <= Work comparisons */}
      {explanation.comparisons.length > 0 && (
        <div className="border border-neutral-200 bg-[#FAFAF8] p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500 mb-2.5">
            Element-Wise Comparison (Need &lt;= Work)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {explanation.comparisons.map((cmp) => (
              <div
                key={cmp.resourceIndex}
                className={`flex items-center justify-between px-3 py-2 border text-xs font-mono ${
                  cmp.satisfied
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-red-300 bg-red-50 text-red-700'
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
        <div className="border border-neutral-950 bg-neutral-950 text-neutral-100 p-4 font-mono text-xs space-y-1">
          <div className="flex items-center gap-1.5 text-neutral-400 mb-1.5 uppercase tracking-wider text-[10px]">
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
        <div className="border border-neutral-200 border-l-[3px] border-l-[#DC2626] bg-[#FAFAF8] p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-900">
            <Lightbulb className="w-3.5 h-3.5 text-[#DC2626]" />
            <span>Why This Happens</span>
          </div>
          {explanation.detailLines.map((line, idx) => (
            <p
              key={idx}
              className="text-xs text-neutral-700 leading-relaxed"
            >
              {line}
            </p>
          ))}
        </div>
      )}
    </Card>
  );
};
