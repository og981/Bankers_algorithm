import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GitPullRequest,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Edit3,
  RotateCcw,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  calculateNeedMatrix,
  cloneSystemConfig,
  resolveResourceVectors,
  validateSystemConfig,
} from '../algorithms/matrixValidation';
import { evaluateResourceRequest } from '../algorithms/resourceRequest';
import { ResourceRequestResult } from '../algorithms/simulationTypes';
import { CLASSIC_SAFE_CONFIG } from '../data/presets';
import { useSimulation } from '../context/SimulationContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MatrixTable } from '../components/ui/MatrixTable';

interface RequestLogEntry {
  id: string;
  processName: string;
  request: number[];
  outcome: ResourceRequestResult['outcome'];
  title: string;
  timestamp: string;
}

export const ResourceRequestPage: React.FC = () => {
  const {
    activeConfig,
    setActiveConfig,
    isConfiguredByUser,
    pendingRequestPreset,
    setPendingRequestPreset,
    addHistoryRecord,
  } = useSimulation();

  const [selectedProcess, setSelectedProcess] = useState<number>(0);
  const [requestDrafts, setRequestDrafts] = useState<string[]>(() =>
    activeConfig.resourceNames.map(() => '0')
  );
  const [lastResult, setLastResult] = useState<ResourceRequestResult | null>(null);
  const [requestLog, setRequestLog] = useState<RequestLogEntry[]>([]);
  const [inputError, setInputError] = useState<string | null>(null);

  useEffect(() => {
    setRequestDrafts((prev) => {
      if (prev.length === activeConfig.resourceNames.length) return prev;
      return activeConfig.resourceNames.map((_, idx) => prev[idx] ?? '0');
    });
    if (selectedProcess >= activeConfig.processNames.length) {
      setSelectedProcess(0);
    }
  }, [activeConfig.resourceNames, activeConfig.processNames.length, selectedProcess]);

  useEffect(() => {
    if (!pendingRequestPreset) return;
    const pIdx = Math.min(
      pendingRequestPreset.processIndex,
      activeConfig.processNames.length - 1
    );
    setSelectedProcess(pIdx);
    setRequestDrafts(pendingRequestPreset.request.map((v) => String(v)));
    setLastResult(null);
    setPendingRequestPreset(null);
  }, [pendingRequestPreset, activeConfig.processNames.length, setPendingRequestPreset]);

  const validation = useMemo(
    () => validateSystemConfig(activeConfig),
    [activeConfig]
  );

  const currentNeed = useMemo(
    () => calculateNeedMatrix(activeConfig.max, activeConfig.allocation),
    [activeConfig.max, activeConfig.allocation]
  );

  const { computedAvailable } = useMemo(
    () => resolveResourceVectors(activeConfig),
    [activeConfig]
  );

  const handleRequestInput = (col: number, val: string) => {
    setInputError(null);
    setRequestDrafts((prev) => prev.map((v, i) => (i === col ? val : v)));
  };

  const handleLoadClassicExample = () => {
    const cfg = cloneSystemConfig(CLASSIC_SAFE_CONFIG);
    setActiveConfig(cfg);
    setSelectedProcess(1);
    setRequestDrafts(['1', '0', '2']);
    setLastResult(null);
    setInputError(null);
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.isValid) {
      setInputError('Base configuration is invalid. Please fix it in the configurator first.');
      return;
    }

    const parsedRequest: number[] = [];
    for (let j = 0; j < activeConfig.resourceNames.length; j++) {
      const raw = (requestDrafts[j] ?? '').trim();
      if (raw === '') {
        setInputError(
          `Request amount for Resource ${activeConfig.resourceNames[j]} cannot be empty.`
        );
        return;
      }
      const num = Number(raw);
      if (!Number.isInteger(num) || num < 0) {
        setInputError(
          `Request amount for Resource ${activeConfig.resourceNames[j]} must be a non-negative integer.`
        );
        return;
      }
      parsedRequest.push(num);
    }

    const result = evaluateResourceRequest(
      activeConfig,
      selectedProcess,
      parsedRequest
    );
    setLastResult(result);
    setInputError(null);

    if (result.outcome === 'GRANTED' && result.committedConfig) {
      setActiveConfig(result.committedConfig);
    }

    setRequestLog((prev) => [
      {
        id: `req-${Date.now()}`,
        processName: result.processName,
        request: [...parsedRequest],
        outcome: result.outcome,
        title: result.title,
        timestamp: new Date().toLocaleTimeString(),
      },
      ...prev,
    ]);

    addHistoryRecord({
      name: `${activeConfig.name} (Req: ${result.processName})`,
      processCount: activeConfig.processNames.length,
      resourceCount: activeConfig.resourceNames.length,
      isSafe: result.outcome === 'GRANTED',
      safeSequenceNames: result.safetyResult?.safeSequenceNames ?? [],
      config: result.committedConfig ?? activeConfig,
      mode: 'request',
      requestSummary: `${result.processName} requested [${parsedRequest.join(', ')}] → ${result.outcome}`,
    });
  };

  const outcomeBannerStyle = (outcome: ResourceRequestResult['outcome']) => {
    switch (outcome) {
      case 'GRANTED':
        return 'border-emerald-300 border-l-4 border-l-emerald-600 bg-emerald-50 text-emerald-950';
      case 'WAITING':
        return 'border-amber-300 border-l-4 border-l-amber-500 bg-amber-50 text-amber-950';
      case 'INVALID':
      case 'UNSAFE':
        return 'border-red-300 border-l-4 border-l-[#DC2626] bg-red-50 text-red-950';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 flex items-center gap-2.5">
            <GitPullRequest className="w-7 h-7 text-[#DC2626]" />
            Resource Request Simulator
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            Test whether a process&apos;s new resource request can be safely granted or must be
            delayed / rolled back.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadClassicExample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 bg-white hover:border-neutral-950"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#DC2626]" />
            Load Classic Example
          </button>
          <Link
            to="/simulator/configure"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 bg-white hover:border-neutral-950"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Base Matrices
          </Link>
        </div>
      </div>

      {!isConfiguredByUser && (
        <Card className="border-l-4 border-l-neutral-950 bg-white flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-neutral-700">
            Currently using a blank 3×3 matrix (all zeros). Configure custom matrices or load the
            classic example to test non-trivial requests.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLoadClassicExample}
              className="px-3.5 py-1.5 text-xs font-semibold bg-neutral-950 text-white hover:bg-[#DC2626]"
            >
              Load Classic Safe Example
            </button>
            <Link
              to="/simulator/configure"
              className="px-3.5 py-1.5 text-xs font-semibold border border-neutral-300 hover:border-neutral-950"
            >
              Custom Setup
            </Link>
          </div>
        </Card>
      )}

      {/* Request Form + Live State Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <h2 className="text-base font-bold tracking-tight text-neutral-950 mb-4">
            Submit Resource Request
          </h2>

          <form onSubmit={handleSubmitRequest} className="space-y-4">
            <div>
              <label
                htmlFor="request-process-select"
                className="block text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500 mb-1.5"
              >
                Requesting Process
              </label>
              <select
                id="request-process-select"
                value={selectedProcess}
                onChange={(e) => setSelectedProcess(Number(e.target.value))}
                className="w-full px-3 py-2 border border-neutral-300 bg-white text-sm font-mono focus:outline-none focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
              >
                {activeConfig.processNames.map((pName, idx) => (
                  <option key={pName} value={idx}>
                    {pName} (Need: [{currentNeed[idx]?.join(', ')}])
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500 mb-1.5">
                Request Vector
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {activeConfig.resourceNames.map((rName, j) => (
                  <label key={rName} className="block">
                    <span className="text-[11px] font-mono text-neutral-500">
                      {rName}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      aria-label={`Request amount for Resource ${rName}`}
                      value={requestDrafts[j] ?? '0'}
                      onChange={(e) => handleRequestInput(j, e.target.value)}
                      className="mt-1 w-full px-2 py-1.5 text-center font-mono text-sm border border-neutral-300 bg-white focus:outline-none focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                    />
                  </label>
                ))}
              </div>
            </div>

            {inputError && (
              <p role="alert" className="text-xs text-[#DC2626] font-semibold">
                {inputError}
              </p>
            )}

            <div className="border border-neutral-200 bg-[#FAFAF8] p-3 text-xs font-mono space-y-1">
              <p>
                Current Available:{' '}
                <span className="font-semibold text-emerald-700">
                  [{computedAvailable.join(', ')}]
                </span>
              </p>
              <p>
                {activeConfig.processNames[selectedProcess]} Remaining Need:{' '}
                <span className="font-semibold text-[#DC2626]">
                  [{currentNeed[selectedProcess]?.join(', ')}]
                </span>
              </p>
              <p>
                {activeConfig.processNames[selectedProcess]} Current Allocation:{' '}
                <span className="font-semibold text-neutral-950">
                  [{activeConfig.allocation[selectedProcess]?.join(', ')}]
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-neutral-950 hover:bg-[#DC2626] transition-colors"
              >
                Evaluate Request
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setRequestDrafts(activeConfig.resourceNames.map(() => '0'));
                  setLastResult(null);
                }}
                aria-label="Clear request values"
                className="p-2.5 border border-neutral-300 bg-white hover:border-neutral-950"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </form>
        </Card>

        {/* Evaluation Result & Condition Pipeline */}
        <Card className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold tracking-tight text-neutral-950">
            Resource Request Decision Trace
          </h2>

          {!lastResult ? (
            <div className="py-12 text-center text-sm text-neutral-500">
              Select a process, enter a request vector, and click{' '}
              <strong className="text-neutral-950">Evaluate Request</strong>{' '}
              to inspect all 4 checks and the safety test.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Final Verdict Banner */}
              <div
                className={`border p-4 ${outcomeBannerStyle(lastResult.outcome)}`}
              >
                <div className="flex items-start gap-3">
                  {lastResult.outcome === 'GRANTED' ? (
                    <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                  ) : lastResult.outcome === 'WAITING' ? (
                    <Clock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="w-6 h-6 text-[#DC2626] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h3 className="text-base font-bold tracking-tight">{lastResult.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed">{lastResult.explanation}</p>
                  </div>
                </div>
              </div>

              {/* Condition Checks */}
              <div className="space-y-2.5">
                {lastResult.conditionChecks.map((chk) => (
                  <div
                    key={chk.id}
                    className={`border p-3.5 ${
                      chk.passed
                        ? 'border-emerald-300 bg-emerald-50/40'
                        : 'border-red-300 bg-red-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-neutral-950 flex items-center gap-2">
                        {chk.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#DC2626]" />
                        )}
                        {chk.title}
                      </span>
                      <Badge tone={chk.passed ? 'emerald' : 'rose'}>
                        {chk.passed ? 'Passed' : 'Failed'}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-neutral-700">
                      {chk.message}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {chk.details.map((d, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] font-mono px-2 py-0.5 bg-white border border-neutral-300 text-neutral-800"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Before Request vs After Request Comparison */}
      {lastResult && lastResult.temporaryAvailable && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold tracking-tight text-neutral-950">
                Before Request vs Temporary / Resulting State
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                {lastResult.outcome === 'GRANTED'
                  ? 'Changes highlighted below have been committed to the active system configuration.'
                  : 'Temporary state was UNSAFE, so all changes shown on the right were rolled back.'}
              </p>
            </div>
            <Badge tone={lastResult.outcome === 'GRANTED' ? 'emerald' : 'rose'}>
              {lastResult.outcome === 'GRANTED' ? 'Committed' : 'Rolled Back'}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="border border-neutral-200 p-3.5 bg-[#FAFAF8] space-y-1.5">
              <p className="font-bold text-neutral-950">
                Original State (Before Request)
              </p>
              <p>Original Available: [{lastResult.originalAvailable.join(', ')}]</p>
              <p>
                Original {lastResult.processName} Allocation: [
                {lastResult.originalAllocation[lastResult.processIndex].join(', ')}]
              </p>
              <p>
                Original {lastResult.processName} Need: [
                {lastResult.originalNeed[lastResult.processIndex].join(', ')}]
              </p>
            </div>

            <div className="border border-amber-300 p-3.5 bg-amber-50/50 space-y-1.5">
              <p className="font-bold text-amber-900">
                {lastResult.outcome === 'GRANTED'
                  ? 'Committed State (After Request)'
                  : 'Temporary Test State (Rolled Back)'}
              </p>
              <p>Temporary Available&apos;: [{lastResult.temporaryAvailable.join(', ')}]</p>
              <p>
                Temporary {lastResult.processName} Allocation&apos;: [
                {lastResult.temporaryAllocation![lastResult.processIndex].join(', ')}]
              </p>
              <p>
                Temporary {lastResult.processName} Need&apos;: [
                {lastResult.temporaryNeed![lastResult.processIndex].join(', ')}]
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <MatrixTable
              title="Original Allocation"
              processNames={activeConfig.processNames}
              resourceNames={activeConfig.resourceNames}
              matrix={lastResult.originalAllocation}
              highlightedRow={lastResult.processIndex}
            />
            <MatrixTable
              title={
                lastResult.outcome === 'GRANTED'
                  ? 'Updated Allocation (Committed)'
                  : 'Temporary Allocation (Rolled Back)'
              }
              processNames={activeConfig.processNames}
              resourceNames={activeConfig.resourceNames}
              matrix={lastResult.temporaryAllocation!}
              diffMatrix={lastResult.originalAllocation}
              highlightedRow={lastResult.processIndex}
              highlightTone={lastResult.outcome === 'GRANTED' ? 'emerald' : 'rose'}
            />
          </div>
        </Card>
      )}

      {/* Current Committed Matrices & Request Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <MatrixTable
            title="Current Committed Allocation"
            processNames={activeConfig.processNames}
            resourceNames={activeConfig.resourceNames}
            matrix={activeConfig.allocation}
          />
          <MatrixTable
            title="Current Committed Need"
            processNames={activeConfig.processNames}
            resourceNames={activeConfig.resourceNames}
            matrix={currentNeed}
          />
        </div>

        <Card className="lg:col-span-4">
          <h3 className="text-sm font-bold tracking-tight text-neutral-950 mb-3">
            Session Request Log
          </h3>
          {requestLog.length === 0 ? (
            <p className="text-xs text-neutral-500">
              No requests evaluated in this session yet.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {requestLog.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 border border-neutral-200 bg-[#FAFAF8] text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-neutral-950">
                      {item.processName}: [{item.request.join(', ')}]
                    </span>
                    <Badge
                      tone={
                        item.outcome === 'GRANTED'
                          ? 'emerald'
                          : item.outcome === 'WAITING'
                            ? 'amber'
                            : 'rose'
                      }
                    >
                      {item.outcome}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    {item.timestamp}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
