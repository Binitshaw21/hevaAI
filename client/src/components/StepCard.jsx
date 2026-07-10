import React from 'react';
import { CheckCircle2, Clock, PlayCircle, RotateCcw, Wrench, AlertCircle } from 'lucide-react';

export default function StepCard({ step, index, runId, onRollback, isSelected, onSelect }) {
  const isRunning = step.status === 'running';
  const isCompleted = step.status === 'completed';
  const isPending = step.status === 'pending';

  return (
    <div
      onClick={() => onSelect(step)}
      className={`relative rounded-xl p-4 transition-all cursor-pointer border ${
        isSelected
          ? 'bg-slate-900/90 border-indigo-500 shadow-lg shadow-indigo-500/10'
          : isRunning
          ? 'bg-slate-900/80 border-sky-500/50 shadow-md shadow-sky-500/10 animate-pulse'
          : 'bg-slate-900/50 border-white/10 hover:border-white/20'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5">
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : isRunning ? (
              <span className="pulse-dot running mt-1.5" />
            ) : (
              <Clock className="w-5 h-5 text-slate-500" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Step {index + 1}</span>
              <h4 className="text-sm font-bold text-white">{step.title}</h4>
              {step.tool && step.tool !== 'none' && (
                <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  <Wrench className="w-2.5 h-2.5" />
                  {step.tool}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400 mt-1 line-clamp-2">{step.description}</p>

            {step.output && (
              <div className="mt-2.5 p-2.5 rounded-lg bg-slate-950/80 border border-white/5 text-xs text-slate-300 font-mono">
                <span className="text-emerald-400 font-semibold">Output: </span>
                {step.output.summary || JSON.stringify(step.output)}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
            isCompleted ? 'bg-emerald-500/15 text-emerald-300' :
            isRunning ? 'bg-sky-500/15 text-sky-300' :
            'bg-slate-800 text-slate-400'
          }`}>
            {step.status}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRollback(runId, step.id);
            }}
            title="Rollback state & memory and re-execute mission starting from this step"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white text-[11px] font-medium transition-all border border-white/5 hover:border-indigo-400"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Rollback Here</span>
          </button>
        </div>
      </div>
    </div>
  );
}
