import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), '.runs-data');
const DATA_FILE = path.join(DATA_DIR, 'runs.json');

class RunRepository {
  constructor() {
    this.runs = new Map();
    this.initStorage();
  }

  initStorage() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach(run => this.runs.set(run.id, run));
        }
      }
    } catch (err) {
      console.error('[RunRepository] Error loading storage:', err.message);
    }
  }

  saveToDisk() {
    try {
      const getCircularReplacer = () => {
        const seen = new WeakSet();
        return (key, value) => {
          if (typeof value === 'object' && value !== null) {
            if (seen.has(value)) {
              return '[Circular]';
            }
            seen.add(value);
          }
          return value;
        };
      };
      const runsArray = Array.from(this.runs.values());
      fs.writeFileSync(DATA_FILE, JSON.stringify(runsArray, getCircularReplacer(), 2), 'utf8');
    } catch (err) {
      console.error('[RunRepository] Error writing to disk:', err.message);
    }
  }

  createRun({ id, goal, initialInstructions = '' }) {
    const run = {
      id,
      goal,
      initialInstructions,
      status: 'IDLE',
      currentStepId: null,
      plan: [],
      snapshots: {}, // stepId -> snapshot of plan and context prior to execution
      events: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.runs.set(id, run);
    this.saveToDisk();
    return run;
  }

  getRun(id) {
    return this.runs.get(id) || null;
  }

  getAllRuns() {
    const arr = Array.from(this.runs.values());
    arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return arr;
  }

  updateRun(id, patch) {
    const run = this.runs.get(id);
    if (!run) return null;
    Object.assign(run, patch, { updatedAt: new Date().toISOString() });
    this.runs.set(id, run);
    this.saveToDisk();
    return run;
  }

  saveSnapshot(runId, stepId, snapshotData) {
    const run = this.runs.get(runId);
    if (!run) return;
    run.snapshots[stepId] = JSON.parse(JSON.stringify(snapshotData));
    this.saveToDisk();
  }

  getSnapshot(runId, stepId) {
    const run = this.runs.get(runId);
    if (!run || !run.snapshots[stepId]) return null;
    return JSON.parse(JSON.stringify(run.snapshots[stepId]));
  }

  appendEvent(runId, eventPayload) {
    const run = this.runs.get(runId);
    if (!run) return;
    run.events.push({
      ...eventPayload,
      timestamp: new Date().toISOString(),
    });
    this.saveToDisk();
  }

  deleteRun(id) {
    const result = this.runs.delete(id);
    if (result) this.saveToDisk();
    return result;
  }
}

export const runRepository = new RunRepository();
