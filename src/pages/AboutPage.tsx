import React from 'react';
import {
  Info,
  Cpu,
  Code2,
  Layers,
  GraduationCap,
  CheckCircle2,
  Target,
  Workflow,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white to-slate-50 dark:from-navy-900 dark:to-indigo-950/40 p-6 sm:p-8">
        <Badge tone="purple" className="mb-3">
          Academic &amp; Engineering Documentation
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Banker&apos;s Algorithm – Interactive Resource Allocation and Deadlock Avoidance Simulator
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          A full-featured educational web laboratory engineered to help computer science students
          and educators interactively configure, simulate, visualize, and master deadlock avoidance
          in modern operating systems.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-500" />
            Project Overview &amp; Problem Statement
          </h2>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            In multiprogrammed operating systems, concurrent processes compete for finite resources.
            Improper allocation can push a system into deadlock. Textbook static tables rarely show
            students <em>why</em> a process is skipped, how the Work vector evolves after resource
            release, or why a seemingly harmless resource request must be rolled back.
          </p>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-500" />
            Objective
          </h2>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Provide a zero-backend, browser-native interactive simulator where learners define custom
            processes and resource types, validate constraints in real time, step forward and
            backward through immutable algorithm snapshots, and understand every decision through
            dynamically generated natural-language explanations.
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
          <Workflow className="w-4 h-4 text-indigo-500" />
          Working Methodology &amp; Algorithms Implemented
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-300">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-navy-950/60">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              1. Banker&apos;s Safety Algorithm
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Computes Need = Max - Allocation, initializes Work = Available and Finish[i] = false,
              performs element-wise Need[i] &lt;= Work comparisons, simulates resource release
              (Work += Allocation[i]), detects safe vs unsafe states, and identifies whether
              multiple valid safe sequences exist.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-navy-950/60">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              2. Resource Request Algorithm
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Evaluates Request &lt;= Need and Request &lt;= Available, creates an isolated
              temporary state, executes the Safety Algorithm on the temporary matrices, commits only
              if Safe, and guarantees exact rollback if Unsafe.
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
            <Code2 className="w-4 h-4 text-purple-500" />
            Technology Stack
          </h2>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {[
              'React 19 + TypeScript (Strict mode & modular algorithm layer)',
              'Vite + Tailwind CSS (Dark-first responsive UI with Light theme)',
              'Framer Motion (Smooth state transitions & resource animations)',
              'Recharts (Live resource utilization & Work vector charts)',
              'React Router + Browser LocalStorage persistence',
              'Vitest + React Testing Library (Automated algorithm verification)',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-amber-500" />
            Main Features &amp; Educational Benefits
          </h2>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {[
              'Custom process (1–20) & resource (1–10) matrix configurator',
              'Manual step-by-step mode with true Previous Step rollback',
              'Interactive choice of eligible processes & Auto playback (0.5x–2x)',
              'Dynamic explanation engine citing exact failing/passing vectors',
              '22-question randomized Practice & Quiz lab with retry mode',
              'LocalStorage simulation history & reusable saved configurations',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Cpu className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-blue-500" />
          Conclusion
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          By pairing a mathematically verified TypeScript simulation engine with visual resource
          pools, timeline snapshots, and step-by-step reasoning, this platform transforms Banker&apos;s
          Algorithm from an abstract textbook procedure into an intuitive, hands-on laboratory.
        </p>
      </Card>
    </div>
  );
};

