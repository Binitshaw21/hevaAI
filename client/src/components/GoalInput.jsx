import React, { useState } from 'react';
import { Play, Sparkles, Sliders, TerminalSquare } from 'lucide-react';

const SAMPLE_CHALLENGES = [
  {
    label: "Benchmark AI Agent Frameworks",
    goal: "Research top 3 AI developer frameworks in 2026, compare their architecture, calculate a comparison score, and generate a executive report",
    instructions: "Prioritize event-driven state loops and transparency benchmarks."
  },
  {
    label: "Symbolic & Statistical Formula Assessment",
    goal: "Calculate statistical metrics over expression (1450 * 0.18) + 420 and verify margin thresholds",
    instructions: "Format output with precision to 4 decimal places."
  },
  {
    label: "API Gateway Inspection & Diagnostic",
    goal: "Inspect target HTTP endpoint https://api.hexa.ai/v1/mock-status and analyze SLA latency payload",
    instructions: "Alert if latency exceeds 50ms."
  }
];

export default function GoalInput({ onStartRun, disabled }) {
  const [goal, setGoal] = useState(SAMPLE_CHALLENGES[0].goal);
  const [instructions, setInstructions] = useState(SAMPLE_CHALLENGES[0].instructions);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!goal.trim()) return;
    onStartRun(goal, instructions);
  };

  const selectChallenge = (sample) => {
    setGoal(sample.goal);
    setInstructions(sample.instructions);
  };

  return (
    <div className="glass-panel-glow rounded-2xl p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span>Launch New Autonomous Agent Mission</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Specify any natural language goal. The agent state engine will dynamically build a plan, execute real tools, and stream thoughts over WebSocket.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Sample Challenges:</span>
          {SAMPLE_CHALLENGES.map((sample, i) => (
            <button
              key={i}
              type="button"
              onClick={() => selectChallenge(sample)}
              className="px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-indigo-600/20 text-indigo-300 border border-white/10 text-xs transition-all"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            rows={2}
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            disabled={disabled}
            placeholder="Enter your natural language objective..."
            className="w-full bg-slate-900/90 border border-white/10 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
          />
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 font-medium"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showAdvanced ? 'Hide Initial Guidance' : 'Add Initial Guidance'}</span>
          </button>

          <button
            type="submit"
            disabled={disabled || !goal.trim()}
            className="btn-primary flex items-center gap-2 text-sm px-6 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Plan & Execute Mission</span>
          </button>
        </div>

        {showAdvanced && (
          <div className="pt-2 border-t border-white/5">
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Initial Domain Instructions or Constraints:
            </label>
            <input
              type="text"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="e.g. Ensure strict verification step, prefer symbolic evaluation..."
              className="w-full bg-slate-900/80 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}
      </form>
    </div>
  );
}
