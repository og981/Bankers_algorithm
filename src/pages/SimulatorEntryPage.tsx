import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Sliders,
  ArrowRight,
  Sparkles,
  Play,
  Eye,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { PRESET_EXAMPLES, PresetExample, createBlankConfig } from '../data/presets';
import { useSimulation } from '../context/SimulationContext';
import { cloneSystemConfig } from '../algorithms/matrixValidation';

export const SimulatorEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const { setActiveConfig, setPendingRequestPreset, activeConfig, isConfiguredByUser } =
    useSimulation();
  const [expandedPresetId, setExpandedPresetId] = useState<string | null>(null);

  const handleStartCustom = () => {
    // Start with a clean custom template if not already editing, or let user jump straight in
    if (!isConfiguredByUser) {
      setActiveConfig(createBlankConfig(3, 3));
    }
    navigate('/simulator/configure');
  };

  const handleStartFreshCustom = () => {
    setActiveConfig(createBlankConfig(3, 3));
    navigate('/simulator/configure');
  };

  const handleLoadPreset = (preset: PresetExample) => {
    const cloned = cloneSystemConfig(preset.config);
    setActiveConfig(cloned);
    if (preset.category === 'request' && preset.requestPayload) {
      setPendingRequestPreset(preset.requestPayload);
      navigate('/request');
    } else {
      setPendingRequestPreset(null);
      navigate('/simulator/configure');
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Interactive Simulator
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Build your own custom system configuration from scratch, or optionally load a classic
          textbook example.
        </p>
      </div>

      {/* PRIMARY OPTION: CREATE MY OWN SIMULATION */}
      <section aria-label="Create custom simulation">
        <div className="relative overflow-hidden rounded-2xl border-2 border-blue-500/40 dark:border-blue-500/40 bg-gradient-to-br from-white via-blue-50/40 to-indigo-50/60 dark:from-navy-900 dark:via-navy-900 dark:to-indigo-950/50 p-6 sm:p-8 lg:p-10 shadow-panel">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <Badge tone="blue">Primary Mode • Full Custom Control</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Create My Own Simulation
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Configure your own processes, resource types and allocation matrices. Automatically
                compute Need = Max - Allocation, validate constraints in real time, and watch the
                Safety Algorithm explain every step.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartCustom}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-glow-blue transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-navy-900"
                >
                  <PlusCircle className="w-5 h-5" />
                  Start Custom Simulation
                  <ArrowRight className="w-4 h-4" />
                </button>

                {isConfiguredByUser && (
                  <button
                    type="button"
                    onClick={handleStartFreshCustom}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-medium border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-navy-850 text-slate-700 dark:text-slate-200 hover:border-blue-500/50 transition-colors"
                  >
                    <Sliders className="w-4 h-4" />
                    New Blank Matrix ({activeConfig.processNames.length}P ×{' '}
                    {activeConfig.resourceNames.length}R active)
                  </button>
                )}
              </div>
            </div>

            {/* Custom simulation visual illustration */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/90 dark:bg-navy-950/90 p-4 shadow-sm font-mono text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2 mb-3">
                  <span className="text-slate-500 dark:text-slate-400">
                    Custom Matrix Workspace
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px]">
                    LIVE NEED = MAX - ALLOC
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center mb-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="text-left">Proc</span>
                  <span>A</span>
                  <span>B</span>
                  <span>C</span>
                </div>
                {[
                  { p: 'P0', vals: ['?', '?', '?'], cls: 'border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-300' },
                  { p: 'P1', vals: ['?', '?', '?'], cls: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300' },
                  { p: 'Pn', vals: ['?', '?', '?'], cls: 'border-purple-500/40 bg-purple-500/10 text-purple-600 dark:text-purple-300' },
                ].map((row) => (
                  <div key={row.p} className="grid grid-cols-4 gap-1.5 items-center mb-1.5">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {row.p}
                    </span>
                    {row.vals.map((v, idx) => (
                      <span
                        key={idx}
                        className={`py-1 rounded border text-center font-semibold ${row.cls}`}
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                ))}
                <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>1–20 Processes</span>
                  <span>1–10 Resources</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECONDARY OPTION: PRESET EXAMPLES (Optional) */}
      <section aria-label="Optional preset examples" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Preset Examples
              </h2>
              <Badge tone="slate">Optional</Badge>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Explore predefined examples to understand how the algorithm works. You can edit any
              matrix after loading.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRESET_EXAMPLES.map((preset) => {
            const isExpanded = expandedPresetId === preset.id;
            return (
              <Card key={preset.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      {preset.title}
                    </h3>
                    <Badge tone={preset.badgeTone}>{preset.badge}</Badge>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {preset.description}
                  </p>
                  <p className="mt-2 text-xs font-mono text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-navy-950/80 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    {preset.expectedSummary}
                  </p>

                  {isExpanded && (
                    <div className="mt-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950/70 p-3 text-xs font-mono overflow-x-auto">
                      <p className="text-slate-500 dark:text-slate-400 mb-1.5">
                        Available: [{preset.config.available.join(', ')}]
                        {preset.requestPayload
                          ? ` | Request(${preset.config.processNames[preset.requestPayload.processIndex]}): [${preset.requestPayload.request.join(', ')}]`
                          : ''}
                      </p>
                      <table className="w-full text-left">
                        <thead>
                          <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                            <th className="py-1 pr-2">Proc</th>
                            <th className="py-1 pr-2">Alloc</th>
                            <th className="py-1">Max</th>
                          </tr>
                        </thead>
                        <tbody>
                          {preset.config.processNames.map((p, i) => (
                            <tr key={p}>
                              <td className="py-0.5 pr-2 font-semibold">{p}</td>
                              <td className="py-0.5 pr-2">
                                [{preset.config.allocation[i].join(', ')}]
                              </td>
                              <td className="py-0.5">[{preset.config.max[i].join(', ')}]</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPresetId(isExpanded ? null : preset.id)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {isExpanded ? 'Hide Matrices' : 'Preview Matrices'}
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLoadPreset(preset)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Load Example
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};

