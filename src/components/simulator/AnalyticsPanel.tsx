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
          <h3 className="text-base font-bold tracking-tight text-neutral-950 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#DC2626]" />
            Live Simulation Analytics
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            Synchronized directly with current step snapshot (Work, Allocation, and Completion).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 border border-neutral-200 mb-5 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
        <div className="bg-[#FAFAF8] p-3">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-500">
            Completed
          </span>
          <p className="text-xl font-bold font-mono text-emerald-700 mt-0.5 tabular-nums">
            {completedCount}
          </p>
        </div>
        <div className="bg-[#FAFAF8] p-3">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-500">
            Remaining
          </span>
          <p className="text-xl font-bold font-mono text-amber-700 mt-0.5 tabular-nums">
            {remainingCount}
          </p>
        </div>
        <div className="bg-[#FAFAF8] p-3">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-500">
            Progress
          </span>
          <p className="text-xl font-bold font-mono text-neutral-950 mt-0.5 tabular-nums">
            {progressPct}%
          </p>
        </div>
        <div className="bg-[#FAFAF8] p-3">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-500">
            Current Work
          </span>
          <p className="text-sm font-bold font-mono text-neutral-950 mt-1.5 truncate tabular-nums">
            [{snapshot.workAfter.join(', ')}]
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-5">
        <div className="h-2 w-full bg-neutral-200 overflow-hidden">
          <div
            className="h-full bg-neutral-950 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={resourceData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="2 2" stroke="#E5E5E5" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#525252' }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#525252' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#0A0A0A',
                borderRadius: '0px',
                color: '#0A0A0A',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar dataKey="initialAvailable" name="Initial Available" fill="#0A0A0A" radius={[0, 0, 0, 0]} />
            <Bar dataKey="currentWork" name="Current Work" fill="#059669" radius={[0, 0, 0, 0]} />
            <Bar dataKey="remainingAllocated" name="Still Held" fill="#D97706" radius={[0, 0, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
