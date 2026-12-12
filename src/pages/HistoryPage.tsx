import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  History,
  Bookmark,
  Play,
  FolderOpen,
  Trash2,
  Edit2,
  Check,
  X,
  HardDrive,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { SystemConfig } from '../algorithms/simulationTypes';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    history,
    deleteHistoryRecord,
    clearHistory,
    savedConfigs,
    renameSavedConfiguration,
    deleteSavedConfiguration,
    setActiveConfig,
  } = useSimulation();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'delete_history'; id: string; label: string }
    | { type: 'clear_history' }
    | { type: 'delete_saved'; id: string; label: string }
    | null
  >(null);

  const handleOpenConfig = (cfg: SystemConfig) => {
    setActiveConfig(cfg);
    navigate('/simulator/configure');
  };

  const handleRerun = (cfg: SystemConfig) => {
    setActiveConfig(cfg);
    navigate('/simulator/run');
  };

  const executeConfirmedDelete = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'delete_history') {
      deleteHistoryRecord(confirmAction.id);
    } else if (confirmAction.type === 'clear_history') {
      clearHistory();
    } else if (confirmAction.type === 'delete_saved') {
      deleteSavedConfiguration(confirmAction.id);
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950 flex items-center gap-2.5">
            <History className="w-7 h-7 text-[#DC2626]" />
            Simulation History &amp; Saved Configurations
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600 flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5" />
            Stored locally in this browser&apos;s LocalStorage (not synced across devices).
          </p>
        </div>
      </div>

      {/* Saved Configurations */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-950 flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#DC2626]" />
            Saved Configurations ({savedConfigs.length})
          </h2>
        </div>

        {savedConfigs.length === 0 ? (
          <Card className="text-center py-8 text-sm text-neutral-500">
            No saved configurations yet. Create a custom setup and click{' '}
            <strong className="text-neutral-950">Save Configuration</strong> to store it here.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedConfigs.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <Card key={item.id} className="flex flex-col justify-between gap-3">
                  <div>
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          aria-label="Rename saved configuration"
                          className="flex-1 px-2.5 py-1 text-sm border border-neutral-950 bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            renameSavedConfiguration(item.id, renameValue);
                            setEditingId(null);
                          }}
                          aria-label="Save name"
                          className="p-1.5 bg-emerald-700 text-white"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                          className="p-1.5 border border-neutral-300"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-neutral-950">
                          {item.name}
                        </h3>
                        <Badge tone="purple">
                          {item.config.processNames.length}P × {item.config.resourceNames.length}R
                        </Badge>
                      </div>
                    )}
                    <p className="text-xs text-neutral-500 mt-1">
                      Updated: {new Date(item.updatedAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenConfig(item.config)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-neutral-300 bg-white hover:border-neutral-950"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRerun(item.config)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-neutral-950 text-white hover:bg-[#DC2626]"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Run
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setRenameValue(item.name);
                        }}
                        aria-label={`Rename ${item.name}`}
                        className="p-1.5 text-neutral-500 hover:text-neutral-950"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            type: 'delete_saved',
                            id: item.id,
                            label: item.name,
                          })
                        }
                        aria-label={`Delete ${item.name}`}
                        className="p-1.5 text-[#DC2626] hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Simulation History */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-neutral-950">
            Completed Simulation History ({history.length})
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmAction({ type: 'clear_history' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-red-300 text-[#DC2626] bg-white hover:bg-red-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <Card className="text-center py-8 text-sm text-neutral-500">
            No simulation runs recorded yet. Complete a Safety Simulation or Resource Request to
            see it logged here.
          </Card>
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-100 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-600">
                    <th className="py-3 px-4 text-left">Date &amp; Time</th>
                    <th className="py-3 px-4 text-left">Simulation Name</th>
                    <th className="py-3 px-4 text-center">Size</th>
                    <th className="py-3 px-4 text-center">Result</th>
                    <th className="py-3 px-4 text-left">Safe Sequence / Request</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {history.map((rec) => (
                    <tr
                      key={rec.id}
                      className="hover:bg-[#FAFAF8]"
                    >
                      <td className="py-3 px-4 text-xs text-neutral-500 whitespace-nowrap">
                        {new Date(rec.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-semibold text-neutral-950">
                        {rec.name}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-xs text-neutral-700">
                        {rec.processCount}P × {rec.resourceCount}R
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge tone={rec.isSafe ? 'emerald' : 'rose'}>
                          {rec.isSafe ? 'SAFE' : 'UNSAFE'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-neutral-700">
                        {rec.requestSummary
                          ? rec.requestSummary
                          : rec.safeSequenceNames.length > 0
                            ? rec.safeSequenceNames.join(' → ')
                            : 'No safe sequence'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenConfig(rec.config)}
                            className="px-2.5 py-1 text-xs font-medium border border-neutral-300 bg-white hover:border-neutral-950"
                          >
                            Open
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRerun(rec.config)}
                            className="px-2.5 py-1 text-xs font-semibold bg-neutral-950 text-white hover:bg-[#DC2626]"
                          >
                            Re-run
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                type: 'delete_history',
                                id: rec.id,
                                label: rec.name,
                              })
                            }
                            aria-label={`Delete history record ${rec.name}`}
                            className="p-1.5 text-[#DC2626] hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>

      <ConfirmDialog
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'clear_history'
            ? 'Clear All Simulation History?'
            : 'Delete Saved Item?'
        }
        description={
          confirmAction?.type === 'clear_history'
            ? 'This will permanently delete every simulation record stored in LocalStorage.'
            : `Are you sure you want to delete "${
                confirmAction && 'label' in confirmAction ? confirmAction.label : ''
              }"?`
        }
        confirmLabel="Delete"
        onConfirm={executeConfirmedDelete}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
