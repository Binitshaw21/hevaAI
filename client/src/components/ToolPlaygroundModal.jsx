import React, { useState } from 'react';
import { X, Play, Wrench, CheckCircle2, AlertCircle, RefreshCw, Terminal } from 'lucide-react';

export default function ToolPlaygroundModal({ isOpen, onClose }) {
  const [selectedTool, setSelectedTool] = useState('calculator');
  const [argumentsJson, setArgumentsJson] = useState('{\n  "expression": "(1450 * 0.18) + 420",\n  "operation": "evaluate"\n}');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const samplePayloads = {
    calculator: '{\n  "expression": "(1450 * 0.18) + 420",\n  "operation": "evaluate"\n}',
    webSearch: '{\n  "query": "AI agent frameworks benchmark 2026",\n  "depth": "detailed"\n}',
    codeSandbox: '{\n  "code": "const scores = [94, 91, 88];\\nconst avg = scores.reduce((a,b)=>a+b,0)/scores.length;\\nsandbox.output = { averageScore: avg, status: \'HIGH_PRECISION\' };"\n}',
    httpInspector: '{\n  "url": "https://api.hexa.ai/v1/mock-status",\n  "method": "GET"\n}'
  };

  const handleToolSelect = (toolName) => {
    setSelectedTool(toolName);
    setArgumentsJson(samplePayloads[toolName] || '{}');
    setResult(null);
    setError(null);
  };

  const handleExecute = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let parsedArgs;
      try {
        parsedArgs = JSON.parse(argumentsJson);
      } catch (err) {
        throw new Error('Invalid JSON arguments format: ' + err.message);
      }

      // Execute via API proxy or direct server endpoint
      const res = await fetch(`/api/tools/${selectedTool}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsedArgs)
      });

      if (!res.ok) {
        // Fallback or display error
        const errText = await res.text();
        throw new Error(`HTTP ${res.status}: ${errText}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="glass-panel-glow rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col border border-white/20 shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-white/10 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Live Tool Playground & Sandbox</h3>
              <p className="text-xs text-slate-400">
                Directly test agent tools independently with custom JSON payloads
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Tool Selector Buttons */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Select Tool to Inspect:
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.keys(samplePayloads).map((toolName) => (
                <button
                  key={toolName}
                  type="button"
                  onClick={() => handleToolSelect(toolName)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 border ${
                    selectedTool === toolName
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-500/25'
                      : 'bg-slate-900 text-slate-300 border-white/10 hover:border-white/20'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>{toolName}</span>
                </button>
              ))}
            </div>
          </div>

          {/* JSON Arguments Editor */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300">
                JSON Arguments Payload
              </label>
              <button
                type="button"
                onClick={() => setArgumentsJson(samplePayloads[selectedTool])}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset to Sample</span>
              </button>
            </div>
            <textarea
              rows={6}
              value={argumentsJson}
              onChange={(e) => setArgumentsJson(e.target.value)}
              className="w-full font-mono text-xs bg-slate-950 border border-white/10 rounded-xl p-3 text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Execute Button */}
          <button
            type="button"
            onClick={handleExecute}
            disabled={loading}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
            <span>{loading ? 'Executing Tool in Sandbox...' : `Execute ${selectedTool}()`}</span>
          </button>

          {/* Output / Error Display */}
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Execution Error:</span> {error}
              </div>
            </div>
          )}

          {result && (
            <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Tool Output Result</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono">
                  Success
                </span>
              </div>
              <pre className="text-xs font-mono text-slate-200 overflow-x-auto bg-slate-900/80 p-3 rounded-lg border border-white/5">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
