import { v4 as uuidv4 } from 'uuid';
import { runRepository } from '../models/runRepository.js';
import { createPlan } from './planner.js';
import { getTool } from '../tools/index.js';
import { llmClient } from './llmClient.js';

export class AgentEngine {
  constructor(socketEmitter) {
    this.emit = socketEmitter; // Function (runId, eventType, payload)
    this.activeLoops = new Set();
  }

  async startRun(goal, initialInstructions = '') {
    const runId = uuidv4();
    const run = runRepository.createRun({ id: runId, goal, initialInstructions });

    this.emitEvent(runId, 'RUN_CREATED', {
      run: {
        id: run.id,
        goal: run.goal,
        initialInstructions: run.initialInstructions,
        status: run.status,
        plan: [],
        createdAt: run.createdAt
      }
    });

    this.emitEvent(runId, 'RUN_STATUS_CHANGED', {
      runId,
      status: 'PLANNING',
      currentStepId: null
    });

    const plan = await createPlan(goal, initialInstructions);
    runRepository.updateRun(runId, { plan, status: 'EXECUTING' });

    this.emitEvent(runId, 'PLAN_GENERATED', {
      runId,
      goal,
      plan
    });

    this.emitEvent(runId, 'RUN_STATUS_CHANGED', {
      runId,
      status: 'EXECUTING',
      currentStepId: plan[0]?.id || null
    });

    // Start execution loop asynchronously
    this.runStepLoop(runId);

    return runRepository.getRun(runId);
  }

  async runStepLoop(runId) {
    if (this.activeLoops.has(runId)) return;
    this.activeLoops.add(runId);

    try {
      while (true) {
        const run = runRepository.getRun(runId);
        if (!run || run.status !== 'EXECUTING') {
          break; // Halts if PAUSED, COMPLETED, or FAILED
        }

        const nextStep = run.plan.find(s => s.status === 'pending');
        if (!nextStep) {
          runRepository.updateRun(runId, {
            status: 'COMPLETED',
            currentStepId: null
          });
          this.emitEvent(runId, 'RUN_STATUS_CHANGED', {
            runId,
            status: 'COMPLETED',
            currentStepId: null
          });
          break;
        }

        // Save rollback snapshot prior to executing this step
        runRepository.saveSnapshot(runId, nextStep.id, {
          plan: run.plan,
          currentStepId: nextStep.id
        });

        // Mark step running
        nextStep.status = 'running';
        runRepository.updateRun(runId, {
          plan: run.plan,
          currentStepId: nextStep.id
        });

        this.emitEvent(runId, 'STEP_STARTED', {
          runId,
          stepId: nextStep.id,
          stepTitle: nextStep.title
        });

        // Stream reasoning thoughts
        let fullReasoning = '';
        for await (const chunk of llmClient.streamReasoning(nextStep, run.plan.filter(s => s.status === 'completed'))) {
          // Check if user paused mid-reasoning
          const checkRun = runRepository.getRun(runId);
          if (checkRun && checkRun.status === 'PAUSED') {
            break;
          }
          fullReasoning += chunk;
          this.emitEvent(runId, 'REASONING_CHUNK', {
            runId,
            stepId: nextStep.id,
            delta: chunk,
            fullReasoning
          });
        }

        // Check if run was paused
        const postReasonRun = runRepository.getRun(runId);
        if (postReasonRun && postReasonRun.status === 'PAUSED') {
          nextStep.status = 'pending';
          runRepository.updateRun(runId, { plan: postReasonRun.plan });
          break;
        }

        // Execute tool if needed
        let output = null;
        if (nextStep.tool && nextStep.tool !== 'none') {
          const toolInstance = getTool(nextStep.tool);
          const toolCallId = uuidv4();

          this.emitEvent(runId, 'TOOL_CALL_STARTED', {
            runId,
            stepId: nextStep.id,
            toolCallId,
            toolName: nextStep.tool,
            arguments: nextStep.arguments
          });

          const startTime = Date.now();
          if (toolInstance) {
            output = await toolInstance.execute(nextStep.arguments || {});
          } else {
            output = { error: `Tool ${nextStep.tool} not found` };
          }
          const durationMs = Date.now() - startTime;

          this.emitEvent(runId, 'TOOL_CALL_RESULT', {
            runId,
            stepId: nextStep.id,
            toolCallId,
            toolName: nextStep.tool,
            result: output,
            durationMs
          });
        } else {
          output = {
            summary: `Synthesized reasoning output for "${nextStep.title}" completed successfully.`
          };
        }

        // Complete step
        nextStep.status = 'completed';
        nextStep.output = output;
        runRepository.updateRun(runId, { plan: run.plan });

        this.emitEvent(runId, 'STEP_COMPLETED', {
          runId,
          stepId: nextStep.id,
          output
        });

        // Small breathing delay between steps
        await new Promise(r => setTimeout(r, 600));
      }
    } catch (err) {
      console.error('[AgentEngine] Fatal error in step loop:', err);
      runRepository.updateRun(runId, { status: 'FAILED' });
      this.emitEvent(runId, 'RUN_STATUS_CHANGED', {
        runId,
        status: 'FAILED',
        error: err.message
      });
    } finally {
      this.activeLoops.delete(runId);
    }
  }

  pauseRun(runId) {
    const run = runRepository.getRun(runId);
    if (!run || run.status !== 'EXECUTING') return null;

    // Reset currently running step back to pending so it cleanly resumes
    const runningStep = run.plan.find(s => s.status === 'running');
    if (runningStep) {
      runningStep.status = 'pending';
    }

    const updated = runRepository.updateRun(runId, {
      status: 'PAUSED',
      plan: run.plan
    });

    this.emitEvent(runId, 'RUN_STATUS_CHANGED', {
      runId,
      status: 'PAUSED',
      currentStepId: run.currentStepId
    });

    return updated;
  }

  resumeRun(runId) {
    const run = runRepository.getRun(runId);
    if (!run || run.status !== 'PAUSED') return null;

    const updated = runRepository.updateRun(runId, {
      status: 'EXECUTING'
    });

    this.emitEvent(runId, 'RUN_STATUS_CHANGED', {
      runId,
      status: 'EXECUTING',
      currentStepId: run.currentStepId
    });

    this.runStepLoop(runId);
    return updated;
  }

  editPlan(runId, updatedSteps) {
    const run = runRepository.getRun(runId);
    if (!run) return null;

    // Merge edits into plan
    run.plan = updatedSteps;
    const updated = runRepository.updateRun(runId, { plan: updatedSteps });

    this.emitEvent(runId, 'PLAN_UPDATED', {
      runId,
      plan: updated.plan,
      reason: 'User modified plan steps explicitly via Plan Editor.'
    });

    return updated;
  }

  addInstruction(runId, instructionText) {
    const run = runRepository.getRun(runId);
    if (!run) return null;

    run.plan.forEach(step => {
      if (step.status === 'pending') {
        step.description += ` [User Guidance: ${instructionText}]`;
      }
    });

    const updated = runRepository.updateRun(runId, { plan: run.plan });

    this.emitEvent(runId, 'PLAN_UPDATED', {
      runId,
      plan: updated.plan,
      reason: `User injected real-time instruction: "${instructionText}"`
    });

    return updated;
  }

  rollbackToStep(runId, targetStepId) {
    const run = runRepository.getRun(runId);
    if (!run) return null;

    const snapshot = runRepository.getSnapshot(runId, targetStepId);
    if (!snapshot) {
      // If snapshot wasn't found, find index and mark targetStepId and downstream as pending
      const targetIdx = run.plan.findIndex(s => s.id === targetStepId);
      if (targetIdx !== -1) {
        for (let i = targetIdx; i < run.plan.length; i++) {
          run.plan[i].status = 'pending';
          run.plan[i].output = null;
        }
      }
    } else {
      run.plan = snapshot.plan;
    }

    const updated = runRepository.updateRun(runId, {
      plan: run.plan,
      status: 'EXECUTING',
      currentStepId: targetStepId
    });

    this.emitEvent(runId, 'ROLLBACK_COMPLETED', {
      runId,
      targetStepId,
      restoredPlan: updated.plan
    });

    this.emitEvent(runId, 'RUN_STATUS_CHANGED', {
      runId,
      status: 'EXECUTING',
      currentStepId: targetStepId
    });

    this.runStepLoop(runId);
    return updated;
  }

  emitEvent(runId, eventType, payload) {
    runRepository.appendEvent(runId, { type: eventType, payload });
    if (this.emit) {
      this.emit(runId, eventType, payload);
    }
  }
}
