import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Minus,
  Play,
  RotateCcw,
  Save,
  FolderOpen,
  CheckCircle2,
  AlertCircle,
  Calculator,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import {
  MAX_PROCESSES,
  MAX_RESOURCES,
  MIN_PROCESSES,
  MIN_RESOURCES,
  cloneSystemConfig,
  hasDataInRemovedDimensions,
  resizeSystemConfig,
  switchResourceInputMode,
  validateSystemConfig,
} from '../algorithms/matrixValidation';
import { ResourceInputMode, SystemConfig } from '../algorithms/simulationTypes';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MatrixTable } from '../components/ui/MatrixTable';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { InfoTooltip } from '../components/ui/Tooltip';
import { createBlankConfig } from '../data/presets';
import { useSimulation } from '../context/SimulationContext';

export const SimulatorConfigPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    activeConfig,
    setActiveConfig,
    savedConfigs,
    saveConfiguration,
  } = useSimulation();

  const [draftConfig, setDraftConfig] = useState<SystemConfig>(() =>
    cloneSystemConfig(activeConfig)
  );
  const [draftCells, setDraftCells] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'emerald' | 'rose' | 'blue';
    text: string;
  } | null>(null);

  const [pendingResize, setPendingResize] = useState<{
    nextP: number;
    nextR: number;
  } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveNameInput, setSaveNameInput] = useState(draftConfig.name);
  const [loadModalOpen, setLoadModalOpen] = useState(false);
  const [needPulse, setNeedPulse] = useState(false);

  const emptyFieldMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(draftCells)) {
      if (v.trim() === '') {
        map[k] = true;
      }
    }
    return map;
  }, [draftCells]);

  const validation = useMemo(
    () => validateSystemConfig(draftConfig, emptyFieldMap),
    [draftConfig, emptyFieldMap]
  );

  const applyResize = (nextP: number, nextR: number) => {
    const clampedP = Math.max(MIN_PROCESSES, Math.min(MAX_PROCESSES, nextP));
    const clampedR = Math.max(MIN_RESOURCES, Math.min(MAX_RESOURCES, nextR));

    if (
      clampedP === draftConfig.processNames.length &&
      clampedR === draftConfig.resourceNames.length
    ) {
      return;
    }

    if (hasDataInRemovedDimensions(draftConfig, clampedP, clampedR)) {
      setPendingResize({ nextP: clampedP, nextR: clampedR });
      return;
    }

    setDraftConfig((prev) => resizeSystemConfig(prev, clampedP, clampedR));
    setDraftCells({});
  };

  const confirmResize = () => {
    if (!pendingResize) return;
    setDraftConfig((prev) =>
      resizeSystemConfig(prev, pendingResize.nextP, pendingResize.nextR)
    );
    setDraftCells({});
    setPendingResize(null);
  };

  const handleMatrixCellChange = (
    matrixType: 'allocation' | 'max',
    row: number,
    col: number,
    raw: string
  ) => {
    const key = `${matrixType}-${row}-${col}`;
    setDraftCells((prev) => ({ ...prev, [key]: raw }));

    if (raw.trim() === '') {
      return;
    }
    const parsed = Number(raw);
    setDraftConfig((prev) => {
      const next = cloneSystemConfig(prev);
      next[matrixType][row][col] = Number.isNaN(parsed) ? -1 : parsed;
      if (next.inputMode === 'total') {
        const res = validateSystemConfig(next);
        next.available = res.computedAvailable;
      }
      return next;
    });
  };

  const handleVectorCellChange = (
    vectorType: 'available' | 'total',
    col: number,
    raw: string
  ) => {
    const key = `${vectorType}-${col}`;
    setDraftCells((prev) => ({ ...prev, [key]: raw }));
    if (raw.trim() === '') return;

    const parsed = Number(raw);
    setDraftConfig((prev) => {
      const next = cloneSystemConfig(prev);
      const val = Number.isNaN(parsed) ? -1 : parsed;
      if (vectorType === 'available') {
        next.available[col] = val;
      } else {
        const totals = next.totalResources ?? [...next.available];
        totals[col] = val;
        next.totalResources = totals;
        const res = validateSystemConfig(next);
        next.available = res.computedAvailable;
      }
      return next;
    });
  };

  const handleProcessRename = (idx: number, name: string) => {
    setDraftConfig((prev) => {
      const next = cloneSystemConfig(prev);
      next.processNames[idx] = name;
      return next;
    });
  };

  const handleResourceRename = (idx: number, name: string) => {
    setDraftConfig((prev) => {
      const next = cloneSystemConfig(prev);
      next.resourceNames[idx] = name;
      return next;
    });
  };

  const handleModeSwitch = (mode: ResourceInputMode) => {
    setDraftConfig((prev) => switchResourceInputMode(prev, mode));
    setDraftCells({});
  };

  const handleCalculateNeed = () => {
    setNeedPulse(true);
    setTimeout(() => setNeedPulse(false), 700);
    setStatusMessage({
      tone: 'blue',
      text: 'Need matrix is synchronized live using Need = Max - Allocation.',
    });
  };

  const handleValidateClick = () => {
    if (validation.isValid) {
      setStatusMessage({
        tone: 'emerald',
        text: 'Configuration is valid! All matrix dimensions, non-negative integer checks, and capacity constraints pass.',
      });
    } else {
      setStatusMessage({
        tone: 'rose',
        text: `Found ${validation.issues.length} validation issue(s). Please resolve highlighted errors before running.`,
      });
    }
  };

  const handleRunSimulation = () => {
    if (!validation.isValid) {
      handleValidateClick();
      return;
    }
    const finalConfig = cloneSystemConfig(draftConfig);
    finalConfig.available = [...validation.computedAvailable];
    setActiveConfig(finalConfig);
    navigate('/simulator/run');
  };

  const handleReset = () => {
    const fresh = createBlankConfig(3, 3);
    setDraftConfig(fresh);
    setDraftCells({});
    setConfirmResetOpen(false);
    setStatusMessage({
      tone: 'blue',
      text: 'Configuration reset to a blank 3-process, 3-resource workspace.',
    });
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const record = saveConfiguration(saveNameInput || draftConfig.name, draftConfig);
    setDraftConfig((prev) => ({ ...prev, name: record.name }));
    setSaveModalOpen(false);
    setStatusMessage({
      tone: 'emerald',
      text: `Saved configuration "${record.name}" to LocalStorage.`,
    });
  };

  const handleLoadSaved = (cfg: SystemConfig) => {
    const cloned = cloneSystemConfig(cfg);
    setDraftConfig(cloned);
    setDraftCells({});
    setSaveNameInput(cloned.name);
    setLoadModalOpen(false);
    setStatusMessage({
      tone: 'blue',
      text: `Loaded saved configuration "${cloned.name}".`,
    });
  };

  const pCount = draftConfig.processNames.length;
  const rCount = draftConfig.resourceNames.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <button
            type="button"
            onClick={() => navigate('/simulator')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500 hover:text-neutral-950 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Simulator Entry
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
            Custom Simulation Configuration
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Define processes, resource types, Allocation, Maximum Demand, and Available/Total
            resources.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={validation.isValid ? 'emerald' : 'rose'}>
            {validation.isValid
              ? 'Configuration Valid'
              : `${validation.issues.length} Validation Issue(s)`}
          </Badge>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className={`border border-l-4 px-4 py-3 text-sm flex items-center gap-2.5 ${
            statusMessage.tone === 'emerald'
              ? 'border-emerald-300 border-l-emerald-600 bg-emerald-50 text-emerald-900'
              : statusMessage.tone === 'rose'
                ? 'border-red-300 border-l-[#DC2626] bg-red-50 text-red-900'
                : 'border-neutral-300 border-l-neutral-950 bg-white text-neutral-900'
          }`}
        >
          {statusMessage.tone === 'rose' ? (
            <AlertCircle className="w-4 h-4 shrink-0 text-[#DC2626]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Step 1: System Dimensions & Naming */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-bold tracking-tight text-neutral-950">
              Step 1: Define System Configuration
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Configure between 1–20 processes and 1–10 resource types, and customize labels.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Simulation Name:
            </label>
            <input
              type="text"
              value={draftConfig.name}
              onChange={(e) =>
                setDraftConfig((prev) => ({ ...prev, name: e.target.value }))
              }
              aria-label="Simulation Name"
              className="px-3 py-1.5 text-sm border border-neutral-300 bg-white focus:outline-none focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950 w-56"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Processes control */}
          <div className="border border-neutral-200 p-4 bg-[#FAFAF8]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-neutral-950">
                  Number of Processes
                </p>
                <p className="text-xs text-neutral-500">
                  Min {MIN_PROCESSES} • Max {MAX_PROCESSES}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyResize(pCount - 1, rCount)}
                  disabled={pCount <= MIN_PROCESSES}
                  aria-label="Remove process"
                  className="p-2 border border-neutral-300 bg-white hover:bg-neutral-100 disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min={MIN_PROCESSES}
                  max={MAX_PROCESSES}
                  value={pCount}
                  aria-label="Number of processes"
                  onChange={(e) => {
                    const val = Number.parseInt(e.target.value, 10);
                    if (!Number.isNaN(val)) applyResize(val, rCount);
                  }}
                  className="w-16 px-2 py-1.5 text-center font-mono text-sm font-bold border border-neutral-300 bg-white"
                />
                <button
                  type="button"
                  onClick={() => applyResize(pCount + 1, rCount)}
                  disabled={pCount >= MAX_PROCESSES}
                  aria-label="Add process"
                  className="p-2 border border-neutral-300 bg-white hover:bg-neutral-100 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="mt-2.5 text-xs text-neutral-500">
              You can rename any process directly in the left column of the matrices below.
            </p>
          </div>

          {/* Resources control */}
          <div className="border border-neutral-200 p-4 bg-[#FAFAF8]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-neutral-950">
                  Number of Resource Types
                </p>
                <p className="text-xs text-neutral-500">
                  Min {MIN_RESOURCES} • Max {MAX_RESOURCES}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyResize(pCount, rCount - 1)}
                  disabled={rCount <= MIN_RESOURCES}
                  aria-label="Remove resource type"
                  className="p-2 border border-neutral-300 bg-white hover:bg-neutral-100 disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min={MIN_RESOURCES}
                  max={MAX_RESOURCES}
                  value={rCount}
                  aria-label="Number of resource types"
                  onChange={(e) => {
                    const val = Number.parseInt(e.target.value, 10);
                    if (!Number.isNaN(val)) applyResize(pCount, val);
                  }}
                  className="w-16 px-2 py-1.5 text-center font-mono text-sm font-bold border border-neutral-300 bg-white"
                />
                <button
                  type="button"
                  onClick={() => applyResize(pCount, rCount + 1)}
                  disabled={rCount >= MAX_RESOURCES}
                  aria-label="Add resource type"
                  className="p-2 border border-neutral-300 bg-white hover:bg-neutral-100 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {draftConfig.resourceNames.map((rName, j) => {
                const err = validation.fieldErrors[`resourceNames-${j}`];
                return (
                  <div key={`rname-${j}`}>
                    <input
                      type="text"
                      value={rName}
                      aria-label={`Resource ${j + 1} name`}
                      onChange={(e) => handleResourceRename(j, e.target.value)}
                      className={`w-16 px-2 py-1 text-center text-xs font-mono border bg-white focus:outline-none focus:ring-1 ${
                        err
                          ? 'border-[#DC2626] focus:ring-[#DC2626]'
                          : 'border-neutral-300 focus:border-neutral-950 focus:ring-neutral-950'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      {/* Step 2: Resource Configuration (Available vs Total Mode) */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-bold tracking-tight text-neutral-950 flex items-center gap-2">
              Step 2: Resource Vector Configuration
              <InfoTooltip text="Choose whether to specify currently Available instances directly or Total system instances (Available = Total - Allocated)." />
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Switch seamlessly between entering Available directly or entering Total resource
              capacities.
            </p>
          </div>

          <div
            role="group"
            aria-label="Resource input mode"
            className="inline-flex border border-neutral-950 bg-white"
          >
            <button
              type="button"
              onClick={() => handleModeSwitch('available')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                draftConfig.inputMode === 'available'
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Option A: Enter Available
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('total')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors border-l border-neutral-950 ${
                draftConfig.inputMode === 'total'
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Option B: Enter Total Resources
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-neutral-200">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-100 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-600">
                <th className="py-2.5 px-3 text-left">Vector</th>
                {draftConfig.resourceNames.map((rName, j) => (
                  <th key={`vec-hdr-${j}`} className="py-2.5 px-3 text-center">
                    {rName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {draftConfig.inputMode === 'total' && (
                <tr>
                  <td className="py-2.5 px-3 font-medium text-neutral-800">
                    Total Resources (Editable)
                  </td>
                  {draftConfig.resourceNames.map((rName, j) => {
                    const key = `total-${j}`;
                    const err = validation.fieldErrors[key];
                    const val =
                      key in draftCells
                        ? draftCells[key]
                        : String(draftConfig.totalResources?.[j] ?? 0);
                    return (
                      <td key={key} className="py-2 px-2 text-center align-top">
                        <input
                          type="number"
                          min={0}
                          step={1}
                          aria-label={`Total instances for Resource ${rName}`}
                          value={val}
                          onChange={(e) =>
                            handleVectorCellChange('total', j, e.target.value)
                          }
                          className={`w-16 px-2 py-1.5 text-center font-mono text-sm border bg-white focus:outline-none focus:ring-1 ${
                            err
                              ? 'border-[#DC2626] focus:ring-[#DC2626]'
                              : 'border-neutral-300 focus:border-neutral-950 focus:ring-neutral-950'
                          }`}
                        />
                        {err && (
                          <p className="text-[10px] text-[#DC2626] mt-1 max-w-[110px] mx-auto">
                            {err}
                          </p>
                        )}
                      </td>
                    );
                  })}
                </tr>
              )}

              <tr>
                <td className="py-2.5 px-3 text-xs font-medium text-neutral-500">
                  Total Allocated (Sum of Allocation)
                </td>
                {validation.totalAllocated.map((tot, j) => (
                  <td
                    key={`alloc-sum-${j}`}
                    className="py-2 px-3 text-center font-mono text-sm text-neutral-700 tabular-nums"
                  >
                    {tot}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-2.5 px-3 font-medium text-neutral-800">
                  {draftConfig.inputMode === 'available'
                    ? 'Available Resources (Editable)'
                    : 'Available = Total - Total Allocated'}
                </td>
                {draftConfig.resourceNames.map((rName, j) => {
                  const key = `available-${j}`;
                  const err = validation.fieldErrors[key];
                  const val =
                    key in draftCells
                      ? draftCells[key]
                      : String(draftConfig.available[j] ?? 0);
                  const computed = validation.computedAvailable[j];

                  return (
                    <td key={key} className="py-2 px-2 text-center align-top">
                      {draftConfig.inputMode === 'available' ? (
                        <div>
                          <input
                            type="number"
                            min={0}
                            step={1}
                            aria-label={`Available instances for Resource ${rName}`}
                            value={val}
                            onChange={(e) =>
                              handleVectorCellChange('available', j, e.target.value)
                            }
                            className={`w-16 px-2 py-1.5 text-center font-mono text-sm border bg-white focus:outline-none focus:ring-1 ${
                              err
                                ? 'border-[#DC2626] focus:ring-[#DC2626]'
                                : 'border-neutral-300 focus:border-neutral-950 focus:ring-neutral-950'
                            }`}
                          />
                          {err && (
                            <p className="text-[10px] text-[#DC2626] mt-1 max-w-[110px] mx-auto">
                              {err}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span
                          className={`inline-flex px-2.5 py-1 font-mono text-sm font-semibold border ${
                            computed < 0
                              ? 'bg-red-50 border-red-300 text-[#DC2626]'
                              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          }`}
                        >
                          {computed}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>

              {draftConfig.inputMode === 'available' && (
                <tr>
                  <td className="py-2.5 px-3 text-xs font-medium text-neutral-500">
                    Implied Total Resources (Allocated + Available)
                  </td>
                  {validation.impliedTotal.map((tot, j) => (
                    <td
                      key={`imp-tot-${j}`}
                      className="py-2 px-3 text-center font-mono text-xs text-neutral-500 tabular-nums"
                    >
                      {tot}
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Steps 3, 4, 5: Allocation, Max, and Live Need Matrices */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <MatrixTable
          title="Step 3: Allocation Matrix"
          subtitle="Resources currently held by each process"
          badge={<Badge tone="blue">Editable</Badge>}
          processNames={draftConfig.processNames}
          resourceNames={draftConfig.resourceNames}
          matrix={draftConfig.allocation}
          editable
          fieldPrefix="allocation"
          draftValues={draftCells}
          fieldErrors={validation.fieldErrors}
          onCellChange={(r, c, v) => handleMatrixCellChange('allocation', r, c, v)}
          onProcessRename={handleProcessRename}
        />

        <MatrixTable
          title="Step 4: Maximum Demand Matrix"
          subtitle="Maximum resources each process may request"
          badge={<Badge tone="purple">Editable</Badge>}
          processNames={draftConfig.processNames}
          resourceNames={draftConfig.resourceNames}
          matrix={draftConfig.max}
          editable
          fieldPrefix="max"
          draftValues={draftCells}
          fieldErrors={validation.fieldErrors}
          onCellChange={(r, c, v) => handleMatrixCellChange('max', r, c, v)}
        />

        <div
          className={`transition-all ${
            needPulse ? 'ring-2 ring-emerald-600' : ''
          }`}
        >
          <MatrixTable
            title="Step 5: Need Matrix"
            subtitle="Auto-calculated: Need = Max - Allocation"
            badge={<Badge tone="emerald">Read-Only</Badge>}
            processNames={draftConfig.processNames}
            resourceNames={draftConfig.resourceNames}
            matrix={validation.need}
            editable={false}
          />
          <div className="mt-2 border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-600 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>
              Formula: <code className="font-mono font-semibold text-neutral-950">Need[i][j] = Max[i][j] - Allocation[i][j]</code>
            </span>
          </div>
        </div>
      </div>

      {/* Validation summary if invalid */}
      {!validation.isValid && (
        <Card className="border-red-300 border-l-4 border-l-[#DC2626] bg-red-50/40">
          <h3 className="text-sm font-bold text-[#DC2626] flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4" />
            Validation Errors (Must Resolve Before Running Simulation)
          </h3>
          <ul className="list-disc pl-5 space-y-1 text-xs text-red-800">
            {validation.issues.slice(0, 8).map((issue, idx) => (
              <li key={`${issue.field}-${idx}`}>{issue.message}</li>
            ))}
            {validation.issues.length > 8 && (
              <li>...and {validation.issues.length - 8} more issue(s).</li>
            )}
          </ul>
        </Card>
      )}

      {/* Step 7: Configuration Actions */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCalculateNeed}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border border-neutral-300 bg-white hover:border-neutral-950 transition-colors"
            >
              <Calculator className="w-4 h-4 text-emerald-700" />
              Calculate Need
            </button>

            <button
              type="button"
              onClick={handleValidateClick}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border border-neutral-300 bg-white hover:border-neutral-950 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 text-neutral-950" />
              Validate Configuration
            </button>

            <button
              type="button"
              onClick={() => {
                setSaveNameInput(draftConfig.name);
                setSaveModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border border-neutral-300 bg-white hover:border-neutral-950 transition-colors"
            >
              <Save className="w-4 h-4 text-neutral-950" />
              Save Configuration
            </button>

            <button
              type="button"
              onClick={() => setLoadModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border border-neutral-300 bg-white hover:border-neutral-950 transition-colors"
            >
              <FolderOpen className="w-4 h-4 text-amber-700" />
              Load Saved ({savedConfigs.length})
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border border-red-300 text-[#DC2626] hover:bg-red-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          <button
            type="button"
            onClick={handleRunSimulation}
            disabled={!validation.isValid}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-neutral-950 hover:bg-[#DC2626] disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-950"
          >
            <Play className="w-4 h-4" />
            Run Simulation
          </button>
        </div>
      </Card>

      {/* Confirm removing non-empty dimensions */}
      <ConfirmDialog
        open={pendingResize !== null}
        title="Confirm Dimension Removal"
        description="The rows or columns you are about to remove contain non-zero values. Do you want to proceed and discard those values?"
        confirmLabel="Remove Dimensions"
        onConfirm={confirmResize}
        onCancel={() => setPendingResize(null)}
      />

      {/* Confirm Reset */}
      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset Configuration?"
        description="This will clear your current Allocation, Maximum, and Available values back to a blank 3×3 template."
        confirmLabel="Reset Matrices"
        onConfirm={handleReset}
        onCancel={() => setConfirmResetOpen(false)}
      />

      {/* Save Configuration Modal */}
      {saveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/45"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveConfig}
            className="w-full max-w-md border border-neutral-950 bg-white p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-neutral-950">
              Save Configuration to LocalStorage
            </h3>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">
                Configuration Name
              </label>
              <input
                type="text"
                required
                value={saveNameInput}
                onChange={(e) => setSaveNameInput(e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 bg-white text-sm focus:outline-none focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="px-4 py-2 text-sm border border-neutral-300 hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold bg-neutral-950 text-white hover:bg-[#DC2626]"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Load Saved Configuration Modal */}
      {loadModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/45"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg border border-neutral-950 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="text-base font-bold text-neutral-950">
                Load Saved Configuration
              </h3>
              <button
                type="button"
                onClick={() => setLoadModalOpen(false)}
                className="text-xs font-semibold uppercase tracking-wider text-neutral-500 hover:text-neutral-950"
              >
                Close
              </button>
            </div>
            {savedConfigs.length === 0 ? (
              <p className="text-sm text-neutral-500 py-6 text-center">
                No saved configurations yet. Save your current setup first!
              </p>
            ) : (
              <div className="max-h-72 overflow-y-auto space-y-2">
                {savedConfigs.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 border border-neutral-200 bg-[#FAFAF8]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-neutral-950">
                        {item.name}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {item.config.processNames.length} Processes ×{' '}
                        {item.config.resourceNames.length} Resources
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLoadSaved(item.config)}
                      className="px-3 py-1.5 text-xs font-semibold bg-neutral-950 text-white hover:bg-[#DC2626]"
                    >
                      Load
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
