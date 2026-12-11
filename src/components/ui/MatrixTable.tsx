import React from 'react';

interface MatrixTableProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  processNames: string[];
  resourceNames: string[];
  matrix: number[][];
  editable?: boolean;
  fieldPrefix?: string;
  draftValues?: Record<string, string>;
  fieldErrors?: Record<string, string>;
  highlightedRow?: number | null;
  highlightTone?: 'blue' | 'emerald' | 'rose' | 'amber';
  diffMatrix?: number[][] | null;
  onCellChange?: (row: number, col: number, rawValue: string) => void;
  onProcessRename?: (row: number, newName: string) => void;
}

export const MatrixTable: React.FC<MatrixTableProps> = ({
  title,
  subtitle,
  badge,
  processNames,
  resourceNames,
  matrix,
  editable = false,
  fieldPrefix = 'cell',
  draftValues,
  fieldErrors,
  highlightedRow = null,
  highlightTone = 'blue',
  diffMatrix = null,
  onCellChange,
  onProcessRename,
}) => {
  const rowHighlightClass =
    highlightTone === 'emerald'
      ? 'bg-emerald-50/70 dark:bg-emerald-500/10'
      : highlightTone === 'rose'
        ? 'bg-rose-50/70 dark:bg-rose-500/10'
        : highlightTone === 'amber'
          ? 'bg-amber-50/70 dark:bg-amber-500/10'
          : 'bg-blue-50/70 dark:bg-blue-500/10';

  return (
    <div
      className={`rounded-xl border ${
        editable
          ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900/90'
          : 'border-slate-200/80 dark:border-slate-800/80 bg-slate-50/80 dark:bg-navy-950/60'
      } overflow-hidden`}
    >
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {badge}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-navy-850/70">
              <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sticky left-0 bg-slate-100 dark:bg-navy-850 z-10 min-w-[84px]">
                Process
              </th>
              {resourceNames.map((resName, j) => (
                <th
                  key={`col-${j}`}
                  className="px-2.5 py-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 min-w-[68px]"
                >
                  {resName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {processNames.map((procName, i) => {
              const isRowHighlighted = highlightedRow === i;
              const procError = fieldErrors?.[`processNames-${i}`];
              return (
                <tr
                  key={`row-${i}`}
                  className={`transition-colors ${
                    isRowHighlighted
                      ? rowHighlightClass
                      : 'hover:bg-slate-50/80 dark:hover:bg-navy-850/40'
                  }`}
                >
                  <td className="px-3 py-2 font-mono font-medium text-slate-800 dark:text-slate-200 sticky left-0 bg-inherit z-10">
                    {onProcessRename ? (
                      <div>
                        <input
                          type="text"
                          value={procName}
                          aria-label={`Process ${i + 1} name`}
                          onChange={(e) => onProcessRename(i, e.target.value)}
                          className={`w-20 px-2 py-1 text-xs font-mono rounded-md border bg-white dark:bg-navy-950 focus:outline-none focus:ring-2 ${
                            procError
                              ? 'border-rose-500 focus:ring-rose-500'
                              : 'border-slate-300 dark:border-slate-700 focus:ring-blue-500'
                          }`}
                        />
                        {procError && (
                          <p className="text-[10px] text-rose-500 mt-0.5 leading-tight">
                            {procError}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span>{procName}</span>
                    )}
                  </td>
                  {resourceNames.map((resName, j) => {
                    const key = `${fieldPrefix}-${i}-${j}`;
                    const err = fieldErrors?.[key];
                    const numericValue = matrix[i]?.[j] ?? 0;
                    const displayValue =
                      draftValues && key in draftValues
                        ? draftValues[key]
                        : String(numericValue);
                    const diffVal = diffMatrix?.[i]?.[j];
                    const changed =
                      diffVal !== undefined && diffVal !== numericValue;

                    return (
                      <td key={key} className="px-2 py-1.5 text-center align-top">
                        {editable ? (
                          <div>
                            <input
                              type="number"
                              min={0}
                              step={1}
                              inputMode="numeric"
                              aria-label={`${title} ${procName} Resource ${resName}`}
                              value={displayValue}
                              onChange={(e) => onCellChange?.(i, j, e.target.value)}
                              className={`w-16 px-2 py-1.5 text-center font-mono text-sm rounded-lg border transition-colors bg-white dark:bg-navy-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                                err
                                  ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/30 focus:ring-rose-500'
                                  : 'border-slate-300 dark:border-slate-700 focus:ring-blue-500'
                              }`}
                            />
                            {err && (
                              <p
                                className="text-[10px] text-rose-500 mt-1 max-w-[96px] mx-auto leading-tight text-left"
                                role="alert"
                              >
                                {err}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span
                            className={`inline-flex items-center justify-center min-w-[2.5rem] px-2 py-1 rounded-md font-mono text-sm ${
                              changed
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold ring-1 ring-amber-500/40'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {numericValue}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

