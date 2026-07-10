import React, { useState } from 'react';
import { Terminal, BrainCircuit, Wrench, CheckCircle, Clock, Copy, Check, Activity, Code } from 'lucide-react';

export default function ExecutionInspector({ selectedStep, streamState, rawEvents = [] }) {
  const [activeTab, setActiveTab] = useState('reasoning'); // 'reasoning' | 'tools' | 'output' | 'events'
  const [copied, setCopied] = useState(false);

  if (!selectedStep) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center text-slate-400 h-full flex flex-col items-center justify-center">
        <Terminal className="w-10 h-10 mb-3 opacity-40 text-indigo-400" />
        <h4 className="text-sm font-semibold text-white">Deep Execution Inspector</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          Select any step from the plan pipeline to inspect real-time thought streams, tool execution payloads, and raw WebSocket packets.
        </p>
      </div>
    );
  }

  const reasoningText = streamState?.reasoning[selectedStep.id] || '';
  const toolCalls = streamState?.toolCalls[selectedStep.id] || [];
  const stepEvents = rawEvents.filter(e => e.payload?.stepId === selectedStep.id);

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-panel rounded-2xl p-5 flex flex-col h-full border border-white/10">
      {/* Header Info */}
      <div className="border-b border-white/10 pb-4 mb-4">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-bold text-indigo-400">
            Step Deep Inspector
          </span>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded uppercase ${
            selectedStep.status === 'completed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
            selectedStep.status === 'running' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 animate-pulse' :
            'bg-slate-800 text-slate-400'
          }`}>
            {selectedStep.status}
          </span>
        </div>
        <h3 className="text-base font-bold text-white mt-1">{selectedStep.title}</h3>
        <p className="text-xs text-slate-400 mt-0.5">{selectedStep.description}</p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-white/10 pb-3 mb-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('reasoning')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'reasoning'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Reasoning Stream</span>
        </button>

        <button
          onClick={() => setActiveTab('tools')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'tools'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>Tool Calls ({toolCalls.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('output')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'output'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          <CheckCircle className="w-3.5 h-3.5" />
          <span>Verified Output</span>
        </button>

        <button
          onClick={() => setActiveTab('events')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'events'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
              : 'bg-slate-900/60 text-slate-400 hover:text-white'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>WS Packets ({stepEvents.length})</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto pr-1">
        {activeTab === 'reasoning' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">Live Streaming Thought Tokens</span>
              {reasoningText && (
                <button
                  onClick={() => copyText(reasoningText)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>
            <div className="rounded-xl bg-slate-950/90 border border-white/10 p-4 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed min-h-[140px]">
              {reasoningText ? (
                <span>{reasoningText}</span>
              ) : (
                <span className="text-slate-500 italic">Waiting for agent thought stream via WebSocket...</span>
              )}
            </div>
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="space-y-4">
            {selectedStep.tool && selectedStep.tool !== 'none' && (
              <div className="rounded-xl bg-purple-950/20 border border-purple-500/30 p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                    Assigned Tool Spec
                  </span>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-200">
                    {selectedStep.tool}()
                  </span>
                </div>
                <pre className="text-xs font-mono text-slate-200 bg-slate-950 p-3 rounded-lg overflow-x-auto">
                  {JSON.stringify(selectedStep.arguments || {}, null, 2)}
                </pre>
              </div>
            )}

            {toolCalls.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No tool invocations recorded yet for this step.
              </div>
            ) : (
              toolCalls.map((tc, idx) => (
                <div key={idx} className="rounded-xl bg-slate-900/90 border border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-indigo-300">
                      Invocation #{idx + 1}: {tc.toolName}()
                    </span>
                    {tc.durationMs !== undefined ? (
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                        {tc.durationMs}ms
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 animate-pulse">
                        Running...
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] font-mono text-slate-400">Arguments:</div>
                  <pre className="text-xs font-mono text-slate-200 bg-slate-950 p-2.5 rounded border border-white/5 overflow-x-auto">
                    {JSON.stringify(tc.arguments, null, 2)}
                  </pre>

                  {tc.result && (
                    <>
                      <div className="text-[11px] font-mono text-emerald-400 pt-1">Execution Output:</div>
                      <pre className="text-xs font-mono text-slate-200 bg-slate-950 p-2.5 rounded border border-white/5 overflow-x-auto">
                        {JSON.stringify(tc.result, null, 2)}
                      </pre>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'output' && (
          <div className="space-y-3">
            {selectedStep.output ? (
              <div className="rounded-xl bg-emerald-950/25 border border-emerald-500/30 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                    Verified Step Output
                  </span>
                  <button
                    onClick={() => copyText(JSON.stringify(selectedStep.output, null, 2))}
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                  </button>
                </div>
                <pre className="text-xs font-mono text-emerald-200 whitespace-pre-wrap overflow-x-auto bg-slate-950/80 p-3 rounded-lg border border-emerald-500/20">
                  {JSON.stringify(selectedStep.output, null, 2)}
                </pre>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-500 text-xs">
                Step has not completed yet. Output will appear here upon completion.
              </div>
            )}
          </div>
        )}

        {activeTab === 'events' && (
          <div className="space-y-2">
            <div className="text-xs text-slate-400 mb-2">
              Raw WebSocket streaming packets received for this step:
            </div>
            {stepEvents.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No packets recorded yet.
              </div>
            ) : (
              stepEvents.map((evt, idx) => (
                <div key={idx} className="rounded-lg bg-slate-950 border border-white/5 p-2.5 font-mono text-[11px]">
                  <div className="flex items-center justify-between text-indigo-400 mb-1">
                    <span className="font-bold">{evt.type}</span>
                    <span className="text-slate-500">{evt.timestamp ? new Date(evt.timestamp).toLocaleTimeString() : ''}</span>
                  </div>
                  <div className="text-slate-400 truncate">
                    {JSON.stringify(evt.payload)}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
