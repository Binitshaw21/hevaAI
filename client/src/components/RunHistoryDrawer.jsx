import React from 'react';
import { X, Clock, PlayCircle, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';

export default function RunHistoryDrawer({ isOpen, onClose, runs, onSelectRun }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md h-full flex flex-col border-l border-white/10 shadow-2xl animate-in slide-in-from-right duration-200">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Mission History Archive</h3>
            <p className="text-xs text-slate-400">Revisit past goals, logs, and execution traces</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {runs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No historical agent runs found yet.
            </div>
          ) : (
            runs.map((run) => (
              <div
                key={run.id}
                onClick={() => {
                  onSelectRun(run);
                  onClose();
                }}
                className="rounded-xl bg-slate-900/80 hover:bg-slate-800/90 border border-white/10 hover:border-indigo-500/40 p-4 cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono text-indigo-400">
                    ID: {run.id.slice(0, 8)}...
                  </span>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    run.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-300' :
                    run.status === 'EXECUTING' ? 'bg-sky-500/20 text-sky-300' :
                    run.status === 'PAUSED' ? 'bg-amber-500/20 text-amber-300' :
                    'bg-slate-800 text-slate-400'
                  }`}>
                    {run.status}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white line-clamp-2">{run.goal}</h4>
                <div className="flex items-center justify-between mt-3 text-[11px] text-slate-400">
                  <span>{run.plan?.length || 0} steps</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(run.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
