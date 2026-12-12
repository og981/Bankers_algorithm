import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  LogOut,
  Edit3,
  GitPullRequest,
  Gauge,
  AlertTriangle,
} from 'lucide-react';
import { validateSystemConfig } from '../algorithms/matrixValidation';
import {
  createInteractiveSession,
  executeChosenEligibleProcess,
  jumpToStep,
  stepBackward,
  stepForward,
} from '../algorithms/simulationEngine';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MatrixTable } from '../components/ui/MatrixTable';
import { ProcessCardGrid } from '../components/simulator/ProcessCardGrid';
import { ResourcePoolPanel } from '../components/simulator/ResourcePoolPanel';
import { ExplanationPanel } from '../components/simulator/ExplanationPanel';
import { AnalyticsPanel } from '../components/simulator/AnalyticsPanel';
import { SafeSequenceBar } from '../components/simulator/SafeSequenceBar';
import { useSimulation } from '../context/SimulationContext';

type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;
const SPEED_OPTIONS: PlaybackSpeed[] = [0.5, 1, 1.5, 2];

export const SimulatorRunPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeConfig, addHistoryRecord } = useSimulation();

  const validation = useMemo(
    () => validateSystemConfig(activeConfig),
    [activeConfig]
  );

  const [mode, setMode] = useState<'manual' | 'auto'>('manual');
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [isPlaying, setIsPlaying] = useState(false);

  const initialBundle = useMemo(() => {
    if (!validation.isValid) return null;
    return createInteractiveSession(activeConfig);
  }, [activeConfig, validation.isValid]);

  const [session, setSession] = useState(() => initialBundle?.session ?? null);
  const deterministicResult = initialBundle?.deterministicResult ?? null;
  const recordedRunSignatureRef = useRef<string | null>(null);

  useEffect(() => {
    if (initialBundle) {
      setSession(initialBundle.session);
      setIsPlaying(false);
      recordedRunSignatureRef.current = null;
    } else {
      setSession(null);
    }
  }, [initialBundle]);

  useEffect(() => {
    if (!isPlaying || !session) return;
    if (session.cursor >= session.history.length - 1) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = Math.round(1400 / speed);
    const timer = window.setTimeout(() => {
      setSession((prev) => (prev ? stepForward(prev) : prev));
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, speed, session]);

  useEffect(() => {
    if (!session || !deterministicResult) return;
    const snap = session.history[session.cursor];
    const isFinal =
      snap.phase === 'complete_safe' || snap.phase === 'complete_unsafe';
    if (!isFinal) return;

    const seqNames = snap.safeSequence.map(
      (idx) => activeConfig.processNames[idx]
    );
    const sig = `${activeConfig.name}-${seqNames.join(',')}-${snap.phase}`;
    if (recordedRunSignatureRef.current === sig) return;
    recordedRunSignatureRef.current = sig;

    addHistoryRecord({
      name: activeConfig.name || 'Custom Simulation',
      processCount: activeConfig.processNames.length,
      resourceCount: activeConfig.resourceNames.length,
      isSafe: snap.phase === 'complete_safe',
      safeSequenceNames: seqNames,
      config: activeConfig,
      mode: 'safety',
    });
  }, [session, deterministicResult, activeConfig, addHistoryRecord]);

  if (!validation.isValid || !session || !deterministicResult) {
    return (
      <Card className="max-w-2xl mx-auto text-center py-10 space-y-4">
        <AlertTriangle className="w-10 h-10 text-amber-600 mx-auto" />
        <h1 className="text-xl font-bold text-neutral-950">
          Configuration Required Before Running Simulation
        </h1>
        <p className="text-sm text-neutral-600">
          Your current system configuration has validation issues. Please review and fix your
          matrices in the configurator first.
        </p>
        <Link
          to="/simulator/configure"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-neutral-950 text-white hover:bg-[#DC2626]"
        >
          <Edit3 className="w-4 h-4" />
          Go to Configuration
        </Link>
      </Card>
    );
  }

  const snapshot = session.history[session.cursor];
  const isAtStart = session.cursor === 0;
  const isAtEnd = session.cursor >= session.history.length - 1;
  const isComplete =
    snapshot.phase === 'complete_safe' || snapshot.phase === 'complete_unsafe';
  const isSafe =
    snapshot.phase === 'complete_safe'
      ? true
      : snapshot.phase === 'complete_unsafe'
        ? false
        : null;

  const unfinished = snapshot.finish
    .map((done, idx) => (!done ? idx : -1))
    .filter((idx) => idx !== -1);

  const releasedByProcessName =
    snapshot.releasedAllocation && snapshot.currentProcessIndex !== null
      ? activeConfig.processNames[snapshot.currentProcessIndex]
      : null;

  const handleRestart = () => {
    setIsPlaying(false);
    if (initialBundle) {
      setSession(createInteractiveSession(activeConfig).session);
    }
  };

  const handleStartAuto = () => {
    setMode('auto');
    if (isAtEnd) {
      const fresh = createInteractiveSession(activeConfig).session;
      setSession(fresh);
    }
    setIsPlaying(true);
  };

  const handleSelectEligible = (procIdx: number) => {
    setIsPlaying(false);
    setSession((prev) =>
      prev ? executeChosenEligibleProcess(prev, procIdx) : prev
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
              Safety Algorithm Execution
            </h1>
            <Badge tone="blue">{activeConfig.name}</Badge>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1">
            Step through each process evaluation manually or run automatically with live resource
            release visualization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/simulator/configure"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 bg-white hover:border-neutral-950"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Matrices
          </Link>
          <Link
            to="/request"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-neutral-950 bg-neutral-950 text-white hover:bg-[#DC2626] hover:border-[#DC2626] transition-colors"
          >
            <GitPullRequest className="w-3.5 h-3.5" />
            Simulate Resource Request
          </Link>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              navigate('/simulator/configure');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-red-300 text-[#DC2626] bg-white hover:bg-red-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            Exit Simulation
          </button>
        </div>
      </div>

      {/* Mode Switch + Playback Controls */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Mode Tabs */}
          <div className="inline-flex border border-neutral-950 bg-white">
            <button
              type="button"
              onClick={() => {
                setMode('manual');
                setIsPlaying(false);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'manual'
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Manual Step-by-Step
            </button>
            <button
              type="button"
              onClick={() => setMode('auto')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors border-l border-neutral-950 ${
                mode === 'auto'
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              Automatic Mode
            </button>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {mode === 'manual' ? (
              <>
                {isAtStart && (
                  <button
                    type="button"
                    onClick={() =>
                      setSession((prev) => (prev ? stepForward(prev) : prev))
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Start
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setSession((prev) => (prev ? stepBackward(prev) : prev))
                  }
                  disabled={isAtStart}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-neutral-300 bg-white hover:border-neutral-950 disabled:opacity-40"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                  Previous Step
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSession((prev) => (prev ? stepForward(prev) : prev))
                  }
                  disabled={isAtEnd}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-neutral-950 text-white hover:bg-[#DC2626] disabled:opacity-40"
                >
                  Next Step
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <>
                {!isPlaying ? (
                  <button
                    type="button"
                    onClick={handleStartAuto}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {isAtStart || isAtEnd ? 'Run Automatically' : 'Resume'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsPlaying(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    Pause
                  </button>
                )}

                <div className="flex items-center gap-1.5 ml-1">
                  <Gauge className="w-4 h-4 text-neutral-500" />
                  {SPEED_OPTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSpeed(s)}
                      className={`px-2 py-1 text-xs font-mono font-semibold border ${
                        speed === s
                          ? 'border-neutral-950 bg-neutral-950 text-white'
                          : 'border-neutral-300 text-neutral-600 hover:border-neutral-950'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-neutral-300 bg-white hover:border-neutral-950"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>
          </div>
        </div>

        {/* Visual Timeline */}
        <div className="mt-4 pt-4 border-t border-neutral-200">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              Execution Timeline
            </span>
            <span className="font-mono font-semibold text-neutral-800">
              Step {session.cursor} of {session.history.length - 1}
            </span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {session.history.map((st, idx) => {
              const isCurrent = idx === session.cursor;
              const isPast = idx < session.cursor;
              const isExec = st.phase === 'evaluate_eligible_execute';
              const isFinal =
                st.phase === 'complete_safe' || st.phase === 'complete_unsafe';
              const label =
                idx === 0
                  ? 'Init'
                  : isFinal
                    ? 'Final Result'
                    : st.currentProcessIndex !== null
                      ? `Step ${idx} (${activeConfig.processNames[st.currentProcessIndex]})`
                      : `Step ${idx}`;

              return (
                <button
                  key={`tl-${idx}`}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setSession((prev) => (prev ? jumpToStep(prev, idx) : prev));
                  }}
                  className={`shrink-0 px-2.5 py-1 text-[11px] font-mono border transition-colors ${
                    isCurrent
                      ? 'border-neutral-950 bg-neutral-950 text-white font-semibold'
                      : isPast
                        ? isExec
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-neutral-300 bg-neutral-100 text-neutral-800'
                        : 'border-neutral-200 text-neutral-500 hover:border-neutral-950'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Main Split: Explanation Engine + Work/Resource Pool */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <ExplanationPanel
            snapshot={snapshot}
            processNames={activeConfig.processNames}
          />

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-[0.08em] text-neutral-950">
                Process States &amp; Vectors
              </h2>
              {mode === 'manual' &&
                !isComplete &&
                snapshot.eligibleProcessIndices.length > 0 && (
                  <span className="text-xs text-[#DC2626] font-semibold">
                    Eligible now:{' '}
                    {snapshot.eligibleProcessIndices
                      .map((idx) => activeConfig.processNames[idx])
                      .join(', ')}{' '}
                    (click a card button to choose order)
                  </span>
                )}
            </div>

            <ProcessCardGrid
              processNames={activeConfig.processNames}
              allocation={activeConfig.allocation}
              max={activeConfig.max}
              need={session.need}
              statuses={snapshot.processStatuses}
              finish={snapshot.finish}
              currentProcessIndex={snapshot.currentProcessIndex}
              eligibleProcessIndices={snapshot.eligibleProcessIndices}
              allowManualChoice={mode === 'manual' && !isComplete}
              onSelectEligibleProcess={handleSelectEligible}
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-base font-bold tracking-tight text-neutral-950">
                  Resource Pools &amp; Work Vector
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Original Allocation matrix stays intact; Work tracks temporary simulated releases.
                </p>
              </div>
              <Badge tone="emerald">Work: [{snapshot.workAfter.join(', ')}]</Badge>
            </div>

            <ResourcePoolPanel
              config={activeConfig}
              currentWork={snapshot.workAfter}
              releasedAllocation={snapshot.releasedAllocation}
              releasedByProcessName={releasedByProcessName}
            />
          </Card>

          <AnalyticsPanel config={activeConfig} snapshot={snapshot} />
        </div>
      </div>

      {/* Reference Matrices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <MatrixTable
          title="Allocation (Original)"
          processNames={activeConfig.processNames}
          resourceNames={activeConfig.resourceNames}
          matrix={activeConfig.allocation}
          highlightedRow={snapshot.currentProcessIndex}
          highlightTone={
            snapshot.phase === 'evaluate_eligible_execute' ? 'emerald' : 'amber'
          }
        />
        <MatrixTable
          title="Maximum Demand"
          processNames={activeConfig.processNames}
          resourceNames={activeConfig.resourceNames}
          matrix={activeConfig.max}
          highlightedRow={snapshot.currentProcessIndex}
        />
        <MatrixTable
          title="Need (Max - Allocation)"
          processNames={activeConfig.processNames}
          resourceNames={activeConfig.resourceNames}
          matrix={session.need}
          highlightedRow={snapshot.currentProcessIndex}
          highlightTone={
            snapshot.phase === 'evaluate_eligible_execute'
              ? 'emerald'
              : snapshot.phase === 'evaluate_ineligible'
                ? 'rose'
                : 'blue'
          }
        />
      </div>

      {/* Safe Sequence & Final State */}
      <SafeSequenceBar
        processNames={activeConfig.processNames}
        safeSequence={snapshot.safeSequence}
        isComplete={isComplete}
        isSafe={isSafe}
        hasMultipleSequences={deterministicResult.hasMultipleSequences}
        unfinishedProcesses={unfinished}
        summaryExplanation={snapshot.explanation.summary}
      />
    </div>
  );
};
