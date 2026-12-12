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
      <div className="pb-5 border-b border-neutral-200">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
          Interactive Simulator
        </h1>
        <p className="mt-1.5 text-sm text-neutral-600">
          Build your own custom system configuration from scratch, or optionally load a classic
          textbook example.
        </p>
      </div>

      {/* PRIMARY OPTION: CREATE MY OWN SIMULATION */}
      <section aria-label="Create custom simulation">
        <div className="border-2 border-neutral-950 bg-white p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <Badge tone="blue">Primary Mode • Full Custom Control</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
                Create My Own Simulation
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-2xl">
                Configure your own processes, resource types and allocation matrices. Automatically
                compute Need = Max - Allocation, validate constraints in real time, and watch the
                Safety Algorithm explain every step.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleStartCustom}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-neutral-950 hover:bg-[#DC2626] transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-950 focus:ring-offset-2"
                >
                  <PlusCircle className="w-5 h-5" />
                  Start Custom Simulation
                  <ArrowRight className="w-4 h-4" />
                </button>

                {isConfiguredByUser && (
                  <button
                    type="button"
                    onClick={handleStartFreshCustom}
                    className="inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-medium border border-neutral-300 bg-[#FAFAF8] text-neutral-800 hover:border-neutral-950 transition-colors"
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
              <div className="border border-neutral-300 bg-[#FAFAF8] p-4 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-neutral-200 pb-2 mb-3">
                  <span className="text-neutral-600 font-semibold">
                    Custom Matrix Workspace
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-semibold">
                    LIVE NEED = MAX - ALLOC
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center mb-2 text-[11px] uppercase tracking-wider text-neutral-500">
                  <span className="text-left">Proc</span>
                  <span>A</span>
                  <span>B</span>
                  <span>C</span>
                </div>
                {[
                  { p: 'P0', vals: ['?', '?', '?'], cls: 'border-neutral-300 bg-white text-neutral-950' },
                  { p: 'P1', vals: ['?', '?', '?'], cls: 'border-neutral-300 bg-white text-neutral-950' },
                  { p: 'Pn', vals: ['?', '?', '?'], cls: 'border-[#DC2626]/40 bg-red-50 text-[#DC2626]' },
                ].map((row) => (
                  <div key={row.p} className="grid grid-cols-4 gap-1.5 items-center mb-1.5">
                    <span className="font-semibold text-neutral-900">
                      {row.p}
                    </span>
                    {row.vals.map((v, idx) => (
                      <span
                        key={idx}
                        className={`py-1 border text-center font-semibold ${row.cls}`}
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                ))}
                <div className="mt-3 pt-2 border-t border-neutral-200 flex items-center justify-between text-[11px] text-neutral-500">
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
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-neutral-200">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-950 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#DC2626]" />
                Preset Examples
              </h2>
              <Badge tone="slate">Optional</Badge>
            </div>
            <p className="text-xs sm:text-sm text-neutral-600 mt-1">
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
                    <h3 className="text-base font-bold tracking-tight text-neutral-950">
                      {preset.title}
                    </h3>
                    <Badge tone={preset.badgeTone}>{preset.badge}</Badge>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {preset.description}
                  </p>
                  <p className="mt-3 text-xs font-mono text-neutral-800 bg-[#FAFAF8] px-3 py-2 border border-neutral-200">
                    {preset.expectedSummary}
                  </p>

                  {isExpanded && (
                    <div className="mt-3 border border-neutral-200 bg-[#FAFAF8] p-3 text-xs font-mono overflow-x-auto">
                      <p className="text-neutral-500 mb-1.5">
                        Available: [{preset.config.available.join(', ')}]
                        {preset.requestPayload
                          ? ` | Request(${preset.config.processNames[preset.requestPayload.processIndex]}): [${preset.requestPayload.request.join(', ')}]`
                          : ''}
                      </p>
                      <table className="w-full text-left">
                        <thead>
                          <tr className="text-neutral-500 border-b border-neutral-200">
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

                <div className="mt-4 pt-3 border-t border-neutral-200 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPresetId(isExpanded ? null : preset.id)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-950"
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-neutral-950 text-white hover:bg-[#DC2626] transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-950"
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
