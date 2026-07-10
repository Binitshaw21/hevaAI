import React from 'react';
import StepCard from './StepCard.jsx';
import { Layers } from 'lucide-react';

export default function PlanVisualizer({ run, onRollback, selectedStep, onSelectStep }) {
  if (!run || !run.plan || run.plan.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center text-slate-400">
        <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm font-medium">No execution plan generated yet.</p>
        <p className="text-xs text-slate-500 mt-1">Submit a goal above to start planning.</p>
      </div>
    );
  }

  const completedCount = run.plan.filter(s => s.status === 'completed').length;
  const progressPercent = Math.round((completedCount / run.plan.length) * 100);

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Autonomous Execution Plan ({run.plan.length} Steps)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Click any step to inspect real-time thoughts & tool calls, or click "Rollback Here" to re-run from any point.
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs font-semibold text-indigo-300">{progressPercent}% Completed</span>
          <div className="w-28 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {run.plan.map((step, idx) => (
          <StepCard
            key={step.id}
            step={step}
            index={idx}
            runId={run.id}
            onRollback={onRollback}
            isSelected={selectedStep && selectedStep.id === step.id}
            onSelect={onSelectStep}
          />
        ))}
      </div>
    </div>
  );
}
