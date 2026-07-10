import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, MoveUp, MoveDown } from 'lucide-react';

export default function PlanEditorModal({ isOpen, onClose, run, onSavePlan }) {
  const [steps, setSteps] = useState([]);

  useEffect(() => {
    if (run && run.plan) {
      setSteps(JSON.parse(JSON.stringify(run.plan)));
    }
  }, [run, isOpen]);

  if (!isOpen || !run) return null;

  const handleStepChange = (index, field, val) => {
    const updated = [...steps];
    updated[index][field] = val;
    setSteps(updated);
  };

  const addStep = () => {
    const newStep = {
      id: `step_custom_${Date.now()}`,
      title: 'Custom User-Injected Step',
      description: 'Specific verification or data processing task added mid-flight.',
      tool: 'none',
      arguments: {},
      status: 'pending'
    };
    setSteps([...steps, newStep]);
  };

  const removeStep = (index) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSavePlan(run.id, steps);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="glass-panel rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col border border-white/20 shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Interactive Plan Editor</h3>
            <p className="text-xs text-slate-400">
              Modify step objectives, switch assigned tools, reorder, or add custom steps mid-execution.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {steps.map((step, idx) => (
            <div key={step.id} className="rounded-xl bg-slate-950/90 border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                    Step {idx + 1}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    Status: {step.status}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => removeStep(idx)}
                  className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Title</label>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => handleStepChange(idx, 'title', e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Tool Required</label>
                  <select
                    value={step.tool || 'none'}
                    onChange={(e) => handleStepChange(idx, 'tool', e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    <option value="none">None (Synthesis)</option>
                    <option value="calculator">calculator</option>
                    <option value="webSearch">webSearch</option>
                    <option value="codeSandbox">codeSandbox</option>
                    <option value="httpInspector">httpInspector</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Description & Objective</label>
                <textarea
                  rows={2}
                  value={step.description}
                  onChange={(e) => handleStepChange(idx, 'description', e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white resize-none"
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addStep}
            className="w-full py-3 rounded-xl border border-dashed border-white/20 hover:border-indigo-400 text-xs font-semibold text-slate-300 hover:text-white flex items-center justify-center gap-2 transition-all bg-slate-900/40"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Custom Step</span>
          </button>
        </div>

        <div className="p-4 border-t border-white/10 flex items-center justify-end gap-3 bg-slate-900/60">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn-primary flex items-center gap-2 text-xs"
          >
            <Save className="w-4 h-4" />
            <span>Save & Apply Updates</span>
          </button>
        </div>
      </div>
    </div>
  );
}
