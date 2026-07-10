class MissionControlSocketClient {
  constructor() {
    this.ws = null;
    this.listeners = new Set();
    this.url = 'ws://localhost:4000';
    this.reconnectTimer = null;
    this.commandQueue = [];
  }

  connect() {
    if (this.ws && (this.ws.readyState === 0 || this.ws.readyState === 1)) {
      return;
    }

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        console.log('[SocketClient] Connected to Heva AI Mission Control Server');
        this.emitLocal({ type: 'CONNECTION_STATUS', status: 'CONNECTED' });
        this.flushQueue();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.emitLocal(data);
        } catch (err) {
          console.error('[SocketClient] Failed to parse message:', err);
        }
      };

      this.ws.onclose = () => {
        console.log('[SocketClient] Disconnected. Reconnecting in 3s...');
        this.emitLocal({ type: 'CONNECTION_STATUS', status: 'DISCONNECTED' });
        this.scheduleReconnect();
      };

      this.ws.onerror = (err) => {
        console.error('[SocketClient] WebSocket Error:', err);
      };
    } catch (err) {
      console.error('[SocketClient] Connection failed:', err);
      this.scheduleReconnect();
    }
  }

  flushQueue() {
    while (this.commandQueue.length > 0 && this.ws && this.ws.readyState === 1) {
      const msg = this.commandQueue.shift();
      this.ws.send(msg);
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 3000);
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  emitLocal(message) {
    for (const listener of this.listeners) {
      listener(message);
    }
  }

  sendCommand(action, payload = {}) {
    const jsonStr = JSON.stringify({ action, payload });
    if (this.ws && this.ws.readyState === 1) {
      this.ws.send(jsonStr);
    } else {
      console.log('[SocketClient] Queuing command until connected:', action);
      this.commandQueue.push(jsonStr);
      this.connect();
    }
  }

  // Convenience command wrappers
  startRun(goal, initialInstructions = '') {
    this.sendCommand('START_RUN', { goal, initialInstructions });
  }

  pauseRun(runId) {
    this.sendCommand('PAUSE_RUN', { runId });
  }

  resumeRun(runId) {
    this.sendCommand('RESUME_RUN', { runId });
  }

  editPlan(runId, updatedSteps) {
    this.sendCommand('EDIT_PLAN', { runId, updatedSteps });
  }

  addInstruction(runId, instructionText) {
    this.sendCommand('ADD_INSTRUCTION', { runId, instructionText });
  }

  rollbackRun(runId, targetStepId) {
    this.sendCommand('ROLLBACK_RUN', { runId, targetStepId });
  }

  fetchHistory() {
    this.sendCommand('GET_ALL_RUNS', {});
  }
}

export const socketClient = new MissionControlSocketClient();
