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

  // Sync session when activeConfig changes
  useEffect(() => {
    if (initialBundle) {
      setSession(initialBundle.session);
      setIsPlaying(false);
      recordedRunSignatureRef.current = null;
    } else {
      setSession(null);
    }
  }, [initialBundle]);

  // Automatic playback timer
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

  // Record simulation to LocalStorage history once when reaching completion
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
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          Configuration Required Before Running Simulation
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Your current system configuration has validation issues. Please review and fix your
          matrices in the configurator first.
        </p>
        <Link
          to="/simulator/configure"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-500"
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Safety Algorithm Execution
            </h1>
            <Badge tone="blue">{activeConfig.name}</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Step through each process evaluation manually or run automatically with live resource
            release visualization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/simulator/configure"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-navy-800"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Matrices
          </Link>
          <Link
            to="/request"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20"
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-rose-300 dark:border-rose-800/70 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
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
          <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 p-1 bg-slate-100 dark:bg-navy-950">
            <button
              type="button"
              onClick={() => {
                setMode('manual');
                setIsPlaying(false);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                mode === 'manual'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Manual Step-by-Step
            </button>
            <button
              type="button"
              onClick={() => setMode('auto')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                mode === 'auto'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400'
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
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500"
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40"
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40"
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
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {isAtStart || isAtEnd ? 'Run Automatically' : 'Resume'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsPlaying(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 text-white hover:bg-amber-500"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    Pause
                  </button>
                )}

                <div className="flex items-center gap-1.5 ml-1">
                  <Gauge className="w-4 h-4 text-slate-400" />
                  {SPEED_OPTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSpeed(s)}
                      className={`px-2 py-1 rounded text-xs font-mono font-semibold border ${
                        speed === s
                          ? 'border-blue-500 bg-blue-500/15 text-blue-600 dark:text-blue-400'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-navy-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restart
            </button>
          </div>
        </div>

        {/* Visual Timeline */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span>Execution Timeline</span>
            <span className="font-mono">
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
                  className={`shrink-0 px-2.5 py-1 rounded-md text-[11px] font-mono border transition-all ${
                    isCurrent
                      ? 'border-blue-500 bg-blue-600 text-white font-semibold'
                      : isPast
                        ? isExec
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-400'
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
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Process States &amp; Vectors
              </h2>
              {mode === 'manual' &&
                !isComplete &&
                snapshot.eligibleProcessIndices.length > 0 && (
                  <span className="text-xs text-cyan-600 dark:text-cyan-400 font-medium">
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
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Resource Pools &amp; Work Vector
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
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

