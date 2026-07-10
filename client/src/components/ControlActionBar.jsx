import React, { useState } from 'react';
import { Pause, Play, PlusCircle, Edit3, RotateCcw, Send } from 'lucide-react';

export default function ControlActionBar({ run, onPause, onResume, onAddInstruction, onOpenPlanEditor }) {
  const [instructionText, setInstructionText] = useState('');
  const [showInjectInput, setShowInjectInput] = useState(false);

  if (!run) return null;

  const handleInject = (e) => {
    e.preventDefault();
    if (!instructionText.trim()) return;
    onAddInstruction(run.id, instructionText);
    setInstructionText('');
    setShowInjectInput(false);
  };

  const isExecuting = run.status === 'EXECUTING';
  const isPaused = run.status === 'PAUSED';

  return (
    <div className="glass-panel rounded-2xl p-4 mb-6 border border-indigo-500/30 bg-slate-900/90 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Real-Time Controls:
          </span>
          {isExecuting && (
            <button
              onClick={() => onPause(run.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold transition-all"
            >
              <Pause className="w-4 h-4 fill-current" />
              <span>Pause Execution</span>
            </button>
          )}

          {isPaused && (
            <button
              onClick={() => onResume(run.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition-all animate-bounce"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Resume Execution</span>
            </button>
          )}

          <button
            onClick={onOpenPlanEditor}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-xs font-medium transition-all"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Plan Steps</span>
          </button>

          <button
            onClick={() => setShowInjectInput(!showInjectInput)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 text-xs font-medium transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Inject Instruction Mid-Flight</span>
          </button>
        </div>

        <div className="text-xs text-slate-400">
          Status:{' '}
          <span className={`font-bold uppercase ${
            isExecuting ? 'text-sky-400' : isPaused ? 'text-amber-400' : 'text-emerald-400'
          }`}>
            {run.status}
          </span>
        </div>
      </div>

      {showInjectInput && (
        <form onSubmit={handleInject} className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2">
          <input
            type="text"
            value={instructionText}
            onChange={(e) => setInstructionText(e.target.value)}
            placeholder="Enter instruction to inject into remaining steps (e.g., 'Ensure output is formatted as markdown table')..."
            className="flex-1 bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
            autoFocus
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Apply</span>
          </button>
        </form>
      )}
    </div>
  );
}
