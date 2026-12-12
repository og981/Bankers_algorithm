import React from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Layers,
  BookOpen,
  HelpCircle,
  ShieldCheck,
  ShieldAlert,
  Activity,
  Bookmark,
  Clock,
  ArrowRight,
  ArrowDown,
  GitBranch,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useSimulation } from '../context/SimulationContext';

const FLOW_STAGES = [
  {
    step: '01',
    title: 'Process Resource Request',
    description:
      'A process Pi submits a Request[i] vector specifying how many instances of each resource type it needs right now.',
    tone: 'blue',
  },
  {
    step: '02',
    title: 'Check Need & Available Resources',
    description:
      'Verify Request[i] <= Need[i] (valid claim) and Request[i] <= Available (sufficient free instances currently exist).',
    tone: 'indigo',
  },
  {
    step: '03',
    title: 'Temporary Allocation',
    description:
      'Tentatively update Available\' = Available - Request, Allocation\' = Allocation + Request, and Need\' = Need - Request.',
    tone: 'purple',
  },
  {
    step: '04',
    title: 'Run Safety Algorithm',
    description:
      'Initialize Work = Available\' and Finish = false. Repeatedly find processes with Need <= Work and simulate releasing their Allocation.',
    tone: 'cyan',
  },
  {
    step: '05',
    title: 'Safe State?',
    description:
      'Check whether Finish[i] === true for every process, meaning at least one safe completion sequence exists.',
    tone: 'amber',
  },
  {
    step: '06',
    title: 'Grant Request / Delay or Reject Request',
    description:
      'If SAFE, commit the allocation. If UNSAFE, roll back temporary changes and delay the process to avoid potential deadlock.',
    tone: 'emerald',
  },
];

export const DashboardPage: React.FC = () => {
  const { history, savedConfigs } = useSimulation();

  const totalSimulations = history.length;
  const safeSimulations = history.filter((h) => h.isSafe).length;
  const unsafeSimulations = history.filter((h) => !h.isSafe).length;
  const savedCount = savedConfigs.length;
  const mostRecent = history[0] ?? null;

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <section className="relative border border-neutral-200 border-t-[4px] border-t-neutral-950 bg-white p-6 sm:p-10 lg:p-12">
        <div className="relative z-10 max-w-3xl">
          <Badge tone="blue" className="mb-5">
            Interactive Operating Systems Laboratory
          </Badge>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-neutral-950 leading-[1.02]">
            BANKER&apos;S ALGORITHM
          </h1>
          <p className="mt-3 text-base sm:text-lg font-semibold text-[#DC2626] tracking-tight">
            Understand. Simulate. Visualize. Master Deadlock Avoidance.
          </p>
          <p className="mt-4 text-sm sm:text-base text-neutral-600 leading-relaxed max-w-2xl">
            An interactive learning platform that demonstrates how operating systems allocate
            resources safely and avoid deadlocks using Banker&apos;s Algorithm.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/simulator/configure"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold tracking-wide text-white bg-neutral-950 hover:bg-[#DC2626] transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-950 focus:ring-offset-2"
            >
              <PlusCircle className="w-4 h-4" />
              CREATE MY OWN SIMULATION
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Link
              to="/simulator"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium border border-neutral-300 bg-[#FAFAF8] text-neutral-800 hover:border-neutral-950 hover:bg-white transition-colors"
            >
              <Layers className="w-4 h-4" />
              Explore Examples
            </Link>
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium border border-neutral-300 bg-[#FAFAF8] text-neutral-800 hover:border-neutral-950 hover:bg-white transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Learn the Algorithm
            </Link>
            <Link
              to="/quiz"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium border border-neutral-300 bg-[#FAFAF8] text-neutral-800 hover:border-neutral-950 hover:bg-white transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              Practice Questions
            </Link>
          </div>
        </div>
      </section>

      {/* Live LocalStorage Statistics */}
      <section aria-label="Simulation statistics">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4 pb-2 border-b border-neutral-200">
          <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-950">
            Workspace Statistics
          </h2>
          <span className="text-xs text-neutral-500">
            Stored locally in browser LocalStorage
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-px bg-neutral-200 border border-neutral-200">
          <div className="bg-white p-5 flex items-center gap-4">
            <div className="p-2.5 border border-neutral-200 bg-[#FAFAF8] text-neutral-950">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Total Simulations
              </p>
              <p className="text-2xl font-bold font-mono text-neutral-950 mt-0.5 tabular-nums">
                {totalSimulations}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 flex items-center gap-4">
            <div className="p-2.5 border border-emerald-300 bg-emerald-50 text-emerald-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Safe Simulations
              </p>
              <p className="text-2xl font-bold font-mono text-emerald-700 mt-0.5 tabular-nums">
                {safeSimulations}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 flex items-center gap-4">
            <div className="p-2.5 border border-red-300 bg-red-50 text-[#DC2626]">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Unsafe Simulations
              </p>
              <p className="text-2xl font-bold font-mono text-[#DC2626] mt-0.5 tabular-nums">
                {unsafeSimulations}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 flex items-center gap-4">
            <div className="p-2.5 border border-neutral-200 bg-[#FAFAF8] text-neutral-950">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Saved Configurations
              </p>
              <p className="text-2xl font-bold font-mono text-neutral-950 mt-0.5 tabular-nums">
                {savedCount}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 sm:col-span-2 xl:col-span-1 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              <Clock className="w-3.5 h-3.5" />
              <span>Most Recent Simulation</span>
            </div>
            {mostRecent ? (
              <div className="mt-1.5">
                <p className="text-sm font-semibold text-neutral-950 truncate">
                  {mostRecent.name}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge tone={mostRecent.isSafe ? 'emerald' : 'rose'}>
                    {mostRecent.isSafe ? 'SAFE' : 'UNSAFE'}
                  </Badge>
                  <span className="text-[11px] font-mono text-neutral-500 truncate">
                    {mostRecent.isSafe
                      ? mostRecent.safeSequenceNames.join(' → ')
                      : `${mostRecent.processCount}P × ${mostRecent.resourceCount}R`}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-neutral-500">
                No simulations run yet. Start by creating one!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Visual Algorithm Overview Flow Diagram */}
      <section aria-label="Algorithm workflow overview">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-4 pb-2 border-b border-neutral-200">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-950">
              How Banker&apos;s Algorithm Works
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Step-by-step deadlock avoidance decision pipeline executed on every resource request.
            </p>
          </div>
          <Link
            to="/request"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] hover:underline"
          >
            <GitBranch className="w-3.5 h-3.5" />
            Try Resource Request Simulator
          </Link>
        </div>

        <Card padding="none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-neutral-200">
            {FLOW_STAGES.map((stage, idx) => (
              <div
                key={stage.step}
                className="relative flex flex-col justify-between bg-white p-5 sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 bg-neutral-950 text-white">
                      STAGE {stage.step}
                    </span>
                    {idx < FLOW_STAGES.length - 1 && (
                      <span className="text-neutral-400 text-[11px] font-mono flex items-center gap-1">
                        Next <ArrowRight className="w-3 h-3 hidden md:inline" />
                        <ArrowDown className="w-3 h-3 md:hidden" />
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold tracking-tight text-neutral-950">
                    {stage.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                    {stage.description}
                  </p>
                </div>

                {idx === FLOW_STAGES.length - 1 && (
                  <div className="mt-4 pt-3 border-t border-neutral-200 flex items-center gap-3 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Safe → Grant
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#DC2626] font-semibold">
                      <XCircle className="w-3.5 h-3.5" /> Unsafe → Rollback
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
};
