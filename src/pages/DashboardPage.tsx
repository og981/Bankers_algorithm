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
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white via-slate-50 to-blue-50/60 dark:from-navy-900 dark:via-navy-900 dark:to-indigo-950/50 p-6 sm:p-10 shadow-sm dark:shadow-panel">
        <div className="relative z-10 max-w-3xl">
          <Badge tone="blue" className="mb-4">
            Interactive Operating Systems Laboratory
          </Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
            BANKER&apos;S ALGORITHM
          </h1>
          <p className="mt-2 text-lg sm:text-xl font-medium text-blue-600 dark:text-blue-400">
            Understand. Simulate. Visualize. Master Deadlock Avoidance.
          </p>
          <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            An interactive learning platform that demonstrates how operating systems allocate
            resources safely and avoid deadlocks using Banker&apos;s Algorithm.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/simulator/configure"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-glow-blue transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-navy-950"
            >
              <PlusCircle className="w-5 h-5" />
              CREATE MY OWN SIMULATION
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Link
              to="/simulator"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-navy-850/90 text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Layers className="w-4 h-4" />
              Explore Examples
            </Link>
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-navy-850/90 text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Learn the Algorithm
            </Link>
            <Link
              to="/quiz"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-navy-850/90 text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              Practice Questions
            </Link>
          </div>
        </div>
      </section>

      {/* Live LocalStorage Statistics */}
      <section aria-label="Simulation statistics">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Workspace Statistics
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Stored locally in browser LocalStorage
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          <Card className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Simulations
              </p>
              <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {totalSimulations}
              </p>
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Safe Simulations
              </p>
              <p className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                {safeSimulations}
              </p>
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Unsafe Simulations
              </p>
              <p className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-0.5">
                {unsafeSimulations}
              </p>
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Saved Configurations
              </p>
              <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {savedCount}
              </p>
            </div>
          </Card>

          <Card className="sm:col-span-2 xl:col-span-1 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              <span>Most Recent Simulation</span>
            </div>
            {mostRecent ? (
              <div className="mt-1.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {mostRecent.name}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge tone={mostRecent.isSafe ? 'emerald' : 'rose'}>
                    {mostRecent.isSafe ? 'SAFE' : 'UNSAFE'}
                  </Badge>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    {mostRecent.isSafe
                      ? mostRecent.safeSequenceNames.join(' → ')
                      : `${mostRecent.processCount}P × ${mostRecent.resourceCount}R`}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                No simulations run yet. Start by creating one!
              </p>
            )}
          </Card>
        </div>
      </section>

      {/* Visual Algorithm Overview Flow Diagram */}
      <section aria-label="Algorithm workflow overview">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              How Banker&apos;s Algorithm Works
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Step-by-step deadlock avoidance decision pipeline executed on every resource request.
            </p>
          </div>
          <Link
            to="/request"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            <GitBranch className="w-3.5 h-3.5" />
            Try Resource Request Simulator
          </Link>
        </div>

        <Card padding="lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FLOW_STAGES.map((stage, idx) => (
              <div
                key={stage.step}
                className="relative flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/70 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                      STAGE {stage.step}
                    </span>
                    {idx < FLOW_STAGES.length - 1 && (
                      <span className="text-slate-400 dark:text-slate-600 text-xs font-mono flex items-center gap-1">
                        Next <ArrowRight className="w-3 h-3 hidden md:inline" />
                        <ArrowDown className="w-3 h-3 md:hidden" />
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {stage.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {stage.description}
                  </p>
                </div>

                {idx === FLOW_STAGES.length - 1 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Safe → Grant
                    </span>
                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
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

