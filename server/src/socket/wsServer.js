import { WebSocketServer } from 'ws';
import { AgentEngine } from '../agent/agentEngine.js';
import { runRepository } from '../models/runRepository.js';
import { listAvailableTools } from '../tools/index.js';

export class MissionControlSocketServer {
  constructor(httpServer) {
    this.wss = new WebSocketServer({ server: httpServer });
    this.clients = new Set();

    this.agentEngine = new AgentEngine((runId, eventType, payload) => {
      this.broadcast({
        type: eventType,
        runId,
        payload,
        timestamp: new Date().toISOString()
      });
    });

    this.init();
  }

  init() {
    this.wss.on('connection', (ws) => {
      console.log('[WebSocket] Client connected.');
      this.clients.add(ws);

      // Send initial snapshot of all historical runs and available tools
      this.send(ws, {
        type: 'INITIAL_STATE',
        payload: {
          runs: runRepository.getAllRuns(),
          tools: listAvailableTools()
        }
      });

      ws.on('message', async (messageData) => {
        try {
          const parsed = JSON.parse(messageData.toString());
          await this.handleClientCommand(ws, parsed);
        } catch (err) {
          console.error('[WebSocket] Error parsing client message:', err.message);
          this.send(ws, {
            type: 'ERROR',
            payload: { message: err.message }
          });
        }
      });

      ws.on('close', () => {
        this.clients.delete(ws);
        console.log('[WebSocket] Client disconnected.');
      });
    });
  }

  async handleClientCommand(ws, command) {
    const { action, payload } = command;
    console.log(`[WebSocket Command] Action: ${action}`, payload);

    switch (action) {
      case 'START_RUN': {
        const { goal, initialInstructions } = payload;
        await this.agentEngine.startRun(goal, initialInstructions);
        break;
      }
      case 'PAUSE_RUN': {
        const { runId } = payload;
        this.agentEngine.pauseRun(runId);
        break;
      }
      case 'RESUME_RUN': {
        const { runId } = payload;
        this.agentEngine.resumeRun(runId);
        break;
      }
      case 'EDIT_PLAN': {
        const { runId, updatedSteps } = payload;
        this.agentEngine.editPlan(runId, updatedSteps);
        break;
      }
      case 'ADD_INSTRUCTION': {
        const { runId, instructionText } = payload;
        this.agentEngine.addInstruction(runId, instructionText);
        break;
      }
      case 'ROLLBACK_RUN': {
        const { runId, targetStepId } = payload;
        this.agentEngine.rollbackToStep(runId, targetStepId);
        break;
      }
      case 'GET_ALL_RUNS': {
        this.send(ws, {
          type: 'ALL_RUNS_LIST',
          payload: { runs: runRepository.getAllRuns() }
        });
        break;
      }
      default:
        console.warn(`[WebSocket] Unknown action: ${action}`);
    }
  }

  safeStringify(obj) {
    const seen = new WeakSet();
    return JSON.stringify(obj, (key, value) => {
      if (typeof value === 'object' && value !== null) {
        if (seen.has(value)) return '[Circular]';
        seen.add(value);
      }
      return value;
    });
  }

  send(ws, messageObject) {
    if (ws.readyState === 1) { // OPEN
      ws.send(this.safeStringify(messageObject));
    }
  }

  broadcast(messageObject) {
    const json = this.safeStringify(messageObject);
    for (const client of this.clients) {
      if (client.readyState === 1) {
        client.send(json);
      }
    }
  }
}
