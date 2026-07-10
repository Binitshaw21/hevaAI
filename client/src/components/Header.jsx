import React from 'react';
import { Shield, Activity, Terminal, History, Cpu, Wrench } from 'lucide-react';

export default function Header({ connectionStatus, onToggleHistory, onOpenToolPlayground, activeRun }) {
  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-white/10 px-6 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Cpu className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-lg tracking-tight text-white">
              HEVA <span className="gradient-text font-extrabold">AGENT MISSION CONTROL</span>
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 font-medium">
              v1.0 Sovereign
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Transparent Autonomous Execution Loop with Real-Time User Intervention
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {activeRun && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-white/10 text-xs">
            <span className="text-slate-400">Run ID:</span>
            <code className="text-indigo-400">{activeRun.id.slice(0, 8)}...</code>
            <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
              activeRun.status === 'EXECUTING' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40' :
              activeRun.status === 'PAUSED' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
              activeRun.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' :
              'bg-slate-500/20 text-slate-400'
            }`}>
              {activeRun.status}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-white/10 text-xs font-medium">
          <span className={`w-2 h-2 rounded-full ${
            connectionStatus === 'CONNECTED' ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'
          }`} />
          <span className={connectionStatus === 'CONNECTED' ? 'text-emerald-400' : 'text-red-400'}>
            {connectionStatus === 'CONNECTED' ? 'Live Stream Active' : 'Offline'}
          </span>
        </div>

        <button
          onClick={onOpenToolPlayground}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <Wrench className="w-4 h-4 text-purple-400" />
          <span>Tool Playground</span>
        </button>

        <button
          onClick={onToggleHistory}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <History className="w-4 h-4 text-indigo-400" />
          <span>Run History</span>
        </button>
      </div>
    </header>
  );
}
