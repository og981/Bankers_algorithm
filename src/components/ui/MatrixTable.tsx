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
      ? 'bg-emerald-50/80'
      : highlightTone === 'rose'
        ? 'bg-red-50/80'
        : highlightTone === 'amber'
          ? 'bg-amber-50/80'
          : 'bg-neutral-100';

  return (
    <div
      className={`border ${
        editable
          ? 'border-neutral-300 bg-white'
          : 'border-neutral-200 bg-[#FAFAF8]'
      } overflow-hidden`}
    >
      <div className="px-4 py-3 border-b border-neutral-200 bg-white flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold tracking-tight text-neutral-950">{title}</h3>
          {subtitle && (
            <p className="text-xs text-neutral-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        {badge}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-100">
              <th className="px-3 py-2 text-left text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-600 sticky left-0 bg-neutral-100 z-10 min-w-[84px]">
                Process
              </th>
              {resourceNames.map((resName, j) => (
                <th
                  key={`col-${j}`}
                  className="px-2.5 py-2 text-center text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-700 min-w-[68px]"
                >
                  {resName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {processNames.map((procName, i) => {
              const isRowHighlighted = highlightedRow === i;
              const procError = fieldErrors?.[`processNames-${i}`];
              return (
                <tr
                  key={`row-${i}`}
                  className={`transition-colors ${
                    isRowHighlighted ? rowHighlightClass : 'hover:bg-neutral-50'
                  }`}
                >
                  <td className="px-3 py-2 font-mono font-semibold text-neutral-900 sticky left-0 bg-inherit z-10">
                    {onProcessRename ? (
                      <div>
                        <input
                          type="text"
                          value={procName}
                          aria-label={`Process ${i + 1} name`}
                          onChange={(e) => onProcessRename(i, e.target.value)}
                          className={`w-20 px-2 py-1 text-xs font-mono border bg-white focus:outline-none focus:ring-1 ${
                            procError
                              ? 'border-[#DC2626] focus:ring-[#DC2626]'
                              : 'border-neutral-300 focus:border-neutral-950 focus:ring-neutral-950'
                          }`}
                        />
                        {procError && (
                          <p className="text-[10px] text-[#DC2626] mt-0.5 leading-tight">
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
                              className={`w-16 px-2 py-1.5 text-center font-mono text-sm border transition-colors bg-white text-neutral-950 focus:outline-none focus:ring-1 ${
                                err
                                  ? 'border-[#DC2626] bg-red-50/50 focus:ring-[#DC2626]'
                                  : 'border-neutral-300 focus:border-neutral-950 focus:ring-neutral-950'
                              }`}
                            />
                            {err && (
                              <p
                                className="text-[10px] text-[#DC2626] mt-1 max-w-[96px] mx-auto leading-tight text-left"
                                role="alert"
                              >
                                {err}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span
                            className={`inline-flex items-center justify-center min-w-[2.5rem] px-2 py-1 font-mono text-sm tabular-nums ${
                              changed
                                ? 'bg-amber-100 text-amber-900 font-semibold border border-amber-400'
                                : 'text-neutral-800'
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
