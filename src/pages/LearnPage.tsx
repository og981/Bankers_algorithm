import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  OctagonAlert,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const CONCEPTS = [
  {
    number: '01',
    title: 'What is a Process?',
    body: 'A process is an executing instance of a program. In resource allocation modeling, each process Pi holds some allocated resources and may request additional resources until it completes its task.',
  },
  {
    number: '02',
    title: 'What are Resources?',
    body: 'Resources are finite hardware or software entities (such as CPU cores, memory frames, printers, tape drives, or mutex locks) categorized into resource types R1, R2, ..., Rm, each having a fixed number of identical instances.',
  },
  {
    number: '03',
    title: 'What is Deadlock?',
    body: 'Deadlock is a permanent blocking state where a set of processes each holds resources while waiting indefinitely for resources held by other processes in the same set.',
  },
  {
    number: '04',
    title: 'What is Deadlock Avoidance?',
    body: 'Deadlock avoidance requires processes to declare their maximum future resource needs in advance. Before granting any request, the OS checks whether the resulting state keeps at least one safe completion path.',
  },
  {
    number: '05',
    title: "What is Banker's Algorithm?",
    body: 'Proposed by Edsger Dijkstra in 1965, Banker’s Algorithm is a classic deadlock avoidance algorithm that tests safety before committing resource allocations.',
  },
  {
    number: '06',
    title: "Why is it called Banker's Algorithm?",
    body: 'It models a small-town banker lending lines of credit: the banker never approves a loan that leaves the bank with too little cash to let at least one customer finish their project and repay their loan.',
  },
  {
    number: '07',
    title: 'Allocation Matrix',
    body: 'An n × m matrix where Allocation[i][j] records how many instances of resource j are currently held by process Pi.',
  },
  {
    number: '08',
    title: 'Maximum Matrix',
    body: 'An n × m matrix where Max[i][j] declares the highest total number of instances of resource j that process Pi will ever demand at once.',
  },
  {
    number: '09',
    title: 'Need Matrix',
    body: 'Computed as Need[i][j] = Max[i][j] - Allocation[i][j]. It tells the OS how many additional instances process Pi may still request to finish.',
  },
  {
    number: '10',
    title: 'Available Vector',
    body: 'A vector of length m where Available[j] indicates how many instances of resource j are currently free in the system (Total[j] - Sum of Allocation[*][j]).',
  },
  {
    number: '11',
    title: 'Work Vector',
    body: 'A temporary working copy of Available initialized as Work = Available at the start of the Safety Algorithm. As simulated processes finish, their Allocation is added to Work.',
  },
  {
    number: '12',
    title: 'Finish Array',
    body: 'A boolean array of length n initialized to false for every process. Finish[i] turns true once the Safety Algorithm confirms Pi can satisfy Need[i] <= Work.',
  },
  {
    number: '13',
    title: 'Safe State',
    body: 'A system state where at least one Safe Sequence exists so that every process can acquire its maximum remaining resources and terminate cleanly.',
  },
  {
    number: '14',
    title: 'Unsafe State',
    body: 'A state where no safe sequence can be guaranteed. An unsafe state does NOT guarantee an immediate deadlock, but deadlock becomes possible if processes request their maximum needs.',
  },
  {
    number: '15',
    title: 'Safe Sequence',
    body: 'An ordering <P_k1, P_k2, ..., P_kn> where each process’s Need is satisfied by Available plus all resources held by earlier processes in the sequence.',
  },
  {
    number: '16',
    title: 'Resource Request Algorithm',
    body: 'When Pi requests Request[i]: verify Request <= Need[i] and Request <= Available, tentatively allocate, run the Safety Algorithm, and commit only if the temporary state is Safe.',
  },
];

export const LearnPage: React.FC = () => {
  const [sampleMax, setSampleMax] = useState<[number, number, number]>([7, 5, 3]);
  const [sampleAlloc, setSampleAlloc] = useState<[number, number, number]>([2, 1, 0]);
  const [sampleWork, setSampleWork] = useState<[number, number, number]>([5, 4, 3]);

  const resourceLabels = ['A', 'B', 'C'];
  const sampleNeed = sampleMax.map((m, idx) => m - sampleAlloc[idx]);
  const isInvalidAlloc = sampleAlloc.some((a, idx) => a > sampleMax[idx]);
  const canExecute =
    !isInvalidAlloc && sampleNeed.every((n, idx) => n <= sampleWork[idx]);
  const nextWork = canExecute
    ? sampleWork.map((w, idx) => w + sampleAlloc[idx])
    : sampleWork;

  const updateTuple = (
    setter: React.Dispatch<React.SetStateAction<[number, number, number]>>,
    idx: number,
    val: string
  ) => {
    const parsed = Math.max(0, Math.min(20, Number.parseInt(val || '0', 10) || 0));
    setter((prev) => {
      const next: [number, number, number] = [...prev];
      next[idx] = parsed;
      return next;
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge tone="blue" className="mb-2">
            Theory &amp; Interactive Formula Explorer
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            Learn the Banker&apos;s Algorithm
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Master every matrix, vector, formula, and safety rule before running custom simulations.
          </p>
        </div>

        <Link
          to="/simulator/configure"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors"
        >
          <PlayCircle className="w-4 h-4" />
          Open Custom Simulator
        </Link>
      </div>

      {/* Core Formulas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Formula 1 • Remaining Need
          </p>
          <p className="mt-2 font-mono text-lg font-bold text-slate-900 dark:text-white">
            Need = Max - Allocation
          </p>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Example: If Max = [3, 2, 2] and Allocation = [1, 0, 2], then Need = [2, 2, 0].
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            Formula 2 • Initialization
          </p>
          <p className="mt-2 font-mono text-lg font-bold text-slate-900 dark:text-white">
            Work = Available
          </p>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Example: If Available = [3, 3, 2], the Safety Algorithm begins with Work = [3, 3, 2].
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Formula 3 • Simulated Release
          </p>
          <p className="mt-2 font-mono text-lg font-bold text-slate-900 dark:text-white">
            Work = Work + Allocation[i]
          </p>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Example: Work [3, 3, 2] + P1 Allocation [2, 0, 0] yields New Work = [5, 3, 2].
          </p>
        </Card>
      </div>

      {/* Interactive Formula Explorer */}
      <Card padding="lg" className="border-blue-500/30">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Calculator className="w-5 h-5 text-blue-500" />
              Interactive Formula Explorer
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Edit the sample values for Process Pi below to see Need, Need &lt;= Work, and Work update immediately.
            </p>
          </div>
          <Badge tone={isInvalidAlloc ? 'rose' : canExecute ? 'emerald' : 'amber'}>
            {isInvalidAlloc
              ? 'Invalid: Allocation > Max'
              : canExecute
                ? 'Eligible: Need <= Work'
                : 'Wait: Need > Work'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-navy-950/60">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
              Max[i] (Maximum Demand)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {resourceLabels.map((label, idx) => (
                <label key={label} className="block">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Res {label}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={sampleMax[idx]}
                    onChange={(e) => updateTuple(setSampleMax, idx, e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 font-mono text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-navy-950/60">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
              Allocation[i] (Currently Held)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {resourceLabels.map((label, idx) => (
                <label key={label} className="block">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Res {label}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={sampleAlloc[idx]}
                    onChange={(e) => updateTuple(setSampleAlloc, idx, e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 font-mono text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-navy-950/60">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
              Current Work Vector
            </p>
            <div className="grid grid-cols-3 gap-2">
              {resourceLabels.map((label, idx) => (
                <label key={label} className="block">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Res {label}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={sampleWork[idx]}
                    onChange={(e) => updateTuple(setSampleWork, idx, e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 font-mono text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 p-4 font-mono text-xs sm:text-sm space-y-1.5">
          <p className="text-blue-300">
            Need[i] = Max[i] - Allocation[i] = [{sampleMax.join(', ')}] - [{sampleAlloc.join(', ')}] = [{sampleNeed.join(', ')}]
          </p>
          {!isInvalidAlloc && (
            <>
              <p className="text-slate-300">
                Check Need &lt;= Work:{' '}
                {resourceLabels
                  .map(
                    (l, idx) =>
                      `${l}: ${sampleNeed[idx]} <= ${sampleWork[idx]} (${
                        sampleNeed[idx] <= sampleWork[idx] ? 'Yes' : 'No'
                      })`
                  )
                  .join(' | ')}
              </p>
              {canExecute ? (
                <p className="text-emerald-400">
                  Decision: Pi finishes → New Work = [{sampleWork.join(', ')}] + [{sampleAlloc.join(', ')}] = [{nextWork.join(', ')}]
                </p>
              ) : (
                <p className="text-amber-400">
                  Decision: Pi must wait because at least one resource Need exceeds Work.
                </p>
              )}
            </>
          )}
        </div>
      </Card>

      {/* Safe vs Unsafe vs Deadlock */}
      <section>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          Safe State vs Unsafe State vs Deadlock
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/15">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="w-5 h-5" />
              <h3>SAFE STATE</h3>
            </div>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              A safe completion sequence exists. Even if every process demands its maximum
              remaining resources, the OS can schedule them one by one to completion.
            </p>
          </Card>

          <Card className="border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/15">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold">
              <AlertTriangle className="w-5 h-5" />
              <h3>UNSAFE STATE</h3>
            </div>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              A safe completion sequence cannot be guaranteed.{' '}
              <strong className="font-semibold">
                Unsafe does NOT automatically mean deadlock has already occurred
              </strong>{' '}
              — processes might still release resources early, or they might block if they all
              request their maximum needs.
            </p>
          </Card>

          <Card className="border-rose-500/30 bg-rose-50/40 dark:bg-rose-950/15">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold">
              <OctagonAlert className="w-5 h-5" />
              <h3>DEADLOCK</h3>
            </div>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Processes are actually blocked indefinitely due to circular resource dependencies.
              All deadlocked states are unsafe, but not all unsafe states are deadlocked.
            </p>
          </Card>
        </div>
      </section>

      {/* 16 Core Concepts Grid */}
      <section>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Complete Concept Reference (16 Essential Topics)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CONCEPTS.map((c) => (
            <Card key={c.number} className="hover:border-blue-500/40 transition-colors">
              <div className="flex items-start gap-3">
                <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-slate-100 dark:bg-navy-800 text-blue-600 dark:text-blue-400">
                  {c.number}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {c.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {c.body}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};

