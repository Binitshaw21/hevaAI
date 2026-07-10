import React, { useState, useEffect } from 'react';
import Header from './components/Header.jsx';
import GoalInput from './components/GoalInput.jsx';
import ControlActionBar from './components/ControlActionBar.jsx';
import PlanVisualizer from './components/PlanVisualizer.jsx';
import ExecutionInspector from './components/ExecutionInspector.jsx';
import PlanEditorModal from './components/PlanEditorModal.jsx';
import RunHistoryDrawer from './components/RunHistoryDrawer.jsx';
import ToolPlaygroundModal from './components/ToolPlaygroundModal.jsx';
import ReportExporter from './components/ReportExporter.jsx';
import { socketClient } from './services/socketClient.js';

export default function App() {
  const [connectionStatus, setConnectionStatus] = useState('DISCONNECTED');
  const [runs, setRuns] = useState([]);
  const [activeRun, setActiveRun] = useState(null);
  const [selectedStep, setSelectedStep] = useState(null);
  const [rawEvents, setRawEvents] = useState([]);
  const [streamState, setStreamState] = useState({
    reasoning: {}, // stepId -> reasoning string
    toolCalls: {}  // stepId -> array of tool calls
  });
  const [isPlanEditorOpen, setIsPlanEditorOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isToolPlaygroundOpen, setIsToolPlaygroundOpen] = useState(false);

  useEffect(() => {
    socketClient.connect();

    const unsubscribe = socketClient.subscribe((msg) => {
      setRawEvents(prev => [...prev.slice(-100), msg]);

      if (msg.type === 'CONNECTION_STATUS') {
        setConnectionStatus(msg.status);
      } else if (msg.type === 'INITIAL_STATE') {
        const list = msg.payload?.runs || [];
        setRuns(list);
        setActiveRun(prev => {
          if (prev) return prev;
          const first = list[0] || null;
          if (first?.plan?.[0]) setSelectedStep(first.plan[0]);
          return first;
        });
      } else if (msg.type === 'RUN_CREATED') {
        const { run } = msg.payload;
        setActiveRun(run);
        setRuns(prev => [run, ...prev.filter(r => r.id !== run.id)]);
      } else if (msg.type === 'RUN_STATUS_CHANGED') {
        const { runId, status, currentStepId } = msg.payload;
        setActiveRun(prev => {
          if (!prev || prev.id === runId) {
            return { ...(prev || { id: runId }), status, currentStepId };
          }
          return prev;
        });
      } else if (msg.type === 'PLAN_GENERATED' || msg.type === 'PLAN_UPDATED') {
        const { runId, plan, goal } = msg.payload;
        setActiveRun(prev => {
          if (!prev || prev.id === runId) {
            const updated = { ...(prev || { id: runId }), plan, goal: goal || prev?.goal };
            if (plan?.[0]) setSelectedStep(plan[0]);
            return updated;
          }
          return prev;
        });
      } else if (msg.type === 'STEP_STARTED') {
        const { runId, stepId } = msg.payload;
        setActiveRun(prev => {
          if (!prev || prev.id !== runId) return prev;
          const updatedPlan = (prev.plan || []).map(s => s.id === stepId ? { ...s, status: 'running' } : s);
          const activeStep = updatedPlan.find(s => s.id === stepId);
          if (activeStep) setSelectedStep(activeStep);
          return { ...prev, plan: updatedPlan, currentStepId: stepId };
        });
      } else if (msg.type === 'REASONING_CHUNK') {
        const { stepId, fullReasoning } = msg.payload;
        setStreamState(prev => ({
          ...prev,
          reasoning: { ...prev.reasoning, [stepId]: fullReasoning }
        }));
      } else if (msg.type === 'TOOL_CALL_STARTED') {
        const { stepId, toolCallId, toolName, arguments: args } = msg.payload;
        setStreamState(prev => {
          const list = prev.toolCalls[stepId] || [];
          return {
            ...prev,
            toolCalls: {
              ...prev.toolCalls,
              [stepId]: [...list, { toolCallId, toolName, arguments: args }]
            }
          };
        });
      } else if (msg.type === 'TOOL_CALL_RESULT') {
        const { stepId, toolCallId, result, durationMs } = msg.payload;
        setStreamState(prev => {
          const list = prev.toolCalls[stepId] || [];
          const updatedList = list.map(tc =>
            tc.toolCallId === toolCallId ? { ...tc, result, durationMs } : tc
          );
          return {
            ...prev,
            toolCalls: { ...prev.toolCalls, [stepId]: updatedList }
          };
        });
      } else if (msg.type === 'STEP_COMPLETED') {
        const { runId, stepId, output } = msg.payload;
        setActiveRun(prev => {
          if (!prev || prev.id !== runId) return prev;
          const updatedPlan = (prev.plan || []).map(s =>
            s.id === stepId ? { ...s, status: 'completed', output } : s
          );
          const activeStep = updatedPlan.find(s => s.id === stepId);
          if (activeStep) setSelectedStep(activeStep);
          return { ...prev, plan: updatedPlan };
        });
      } else if (msg.type === 'ROLLBACK_COMPLETED') {
        const { runId, targetStepId, restoredPlan } = msg.payload;
        setActiveRun(prev => {
          if (!prev || prev.id !== runId) return prev;
          const targetStep = (restoredPlan || []).find(s => s.id === targetStepId);
          if (targetStep) setSelectedStep(targetStep);
          return { ...prev, plan: restoredPlan, currentStepId: targetStepId };
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const handleStartRun = (goal, instructions) => {
    setStreamState({ reasoning: {}, toolCalls: {} });
    setRawEvents([]);
    socketClient.startRun(goal, instructions);
  };

  const handlePause = (runId) => socketClient.pauseRun(runId);
  const handleResume = (runId) => socketClient.resumeRun(runId);
  const handleAddInstruction = (runId, text) => socketClient.addInstruction(runId, text);
  const handleSavePlan = (runId, steps) => socketClient.editPlan(runId, steps);
  const handleRollback = (runId, stepId) => socketClient.rollbackRun(runId, stepId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Header
        connectionStatus={connectionStatus}
        onToggleHistory={() => {
          socketClient.fetchHistory();
          setIsHistoryOpen(true);
        }}
        onOpenToolPlayground={() => setIsToolPlaygroundOpen(true)}
        activeRun={activeRun}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <GoalInput onStartRun={handleStartRun} />

        {activeRun && (
          <ControlActionBar
            run={activeRun}
            onPause={handlePause}
            onResume={handleResume}
            onAddInstruction={handleAddInstruction}
            onOpenPlanEditor={() => setIsPlanEditorOpen(true)}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <PlanVisualizer
            run={activeRun}
            onRollback={handleRollback}
            selectedStep={selectedStep}
            onSelectStep={setSelectedStep}
          />

          <ExecutionInspector
            selectedStep={selectedStep}
            streamState={streamState}
            rawEvents={rawEvents}
          />
        </div>

        {activeRun && <ReportExporter run={activeRun} />}
      </main>

      <PlanEditorModal
        isOpen={isPlanEditorOpen}
        onClose={() => setIsPlanEditorOpen(false)}
        run={activeRun}
        onSavePlan={handleSavePlan}
      />

      <ToolPlaygroundModal
        isOpen={isToolPlaygroundOpen}
        onClose={() => setIsToolPlaygroundOpen(false)}
      />

      <RunHistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        runs={runs}
        onSelectRun={(run) => {
          setActiveRun(run);
          if (run.plan?.[0]) setSelectedStep(run.plan[0]);
        }}
      />
    </div>
  );
}
