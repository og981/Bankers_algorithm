import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { Card } from '../ui/Card';
import { computeResourceAnalytics } from '../../algorithms/simulationEngine';
import { SimulationStepSnapshot, SystemConfig } from '../../algorithms/simulationTypes';

interface AnalyticsPanelProps {
  config: SystemConfig;
  snapshot: SimulationStepSnapshot;
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ config, snapshot }) => {
  const resourceData = computeResourceAnalytics(config, snapshot);
  const completedCount = snapshot.finish.filter(Boolean).length;
  const totalCount = config.processNames.length;
  const remainingCount = totalCount - completedCount;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-500" />
            Live Simulation Analytics
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Synchronized directly with current step snapshot (Work, Allocation, and Completion).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 p-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Completed</span>
          <p className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            {completedCount}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 p-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Remaining</span>
          <p className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400">
            {remainingCount}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 p-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Progress</span>
          <p className="text-xl font-bold font-mono text-blue-600 dark:text-blue-400">
            {progressPct}%
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 p-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Current Work</span>
          <p className="text-sm font-bold font-mono text-slate-900 dark:text-white mt-1 truncate">
            [{snapshot.workAfter.join(', ')}]
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-5">
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={resourceData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0F172A',
                borderColor: '#334155',
                borderRadius: '0.5rem',
                color: '#F8FAFC',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar dataKey="initialAvailable" name="Initial Available" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="currentWork" name="Current Work" fill="#10B981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="remainingAllocated" name="Still Held" fill="#F59E0B" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

