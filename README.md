# Heva AI Full Stack Developer Assignment 1 — Sovereign Agent Mission Control

An autonomous, transparent AI Agent execution loop built **from scratch** (Zero wrapper frameworks: No LangChain, LlamaIndex, or AutoGen) featuring real-time WebSocket thought streaming, deep user intervention (pause, edit plan, inject instructions, rollback), and a state-of-the-art glassmorphic UI.

---

## Key Features & Architecture

### 1. Custom Zero-Framework Agent Loop (`server/src/agent/`)
- **Deterministic State Machine**: Manages transitions across `IDLE` -> `PLANNING` -> `PLANNED` -> `EXECUTING` -> `PAUSED` -> `COMPLETED` | `FAILED`.
- **State & Memory Snapshotting**: Before executing every subtask, the agent snapshots its execution plan and memory state. This enables **instant Time-Travel Rollback** (`rollbackToStep`) to any prior step without restarting the entire mission.
- **Built-in Tool Suite (`server/src/tools/`)**:
  - `calculator`: Exact mathematical and statistical expression evaluator.
  - `webSearch`: Web intelligence and documentation search extraction.
  - `codeSandbox`: Secure JavaScript script sandbox evaluator for data transformation.
  - `httpInspector`: HTTP REST probe for API diagnostics.

### 2. Real-Time WebSocket Streaming Protocol (`server/src/socket/`)
- Emits granular, zero-polling events:
  - `PLAN_GENERATED`, `STEP_STARTED`, `REASONING_CHUNK`, `TOOL_CALL_STARTED`, `TOOL_CALL_RESULT`, `STEP_COMPLETED`, `PLAN_UPDATED`, `ROLLBACK_COMPLETED`.
- Supports bi-directional commands allowing mid-flight intervention.

### 3. Deep User Intervention UX (`client/`)
- **Pause & Resume**: Cleanly halts the loop before upcoming step execution.
- **Interactive Plan Editor**: Add, delete, reorder, or edit step titles and required tools mid-flight.
- **Inject Instruction Mid-Flight**: Appends user guidance to upcoming steps in real time.
- **Rollback & Re-run**: Click `"Rollback Here"` on any step to restore state and re-execute from that subtask.

---

## Directory Structure

```
HevaAI/
├── server/
│   ├── src/
│   │   ├── app.js                 # Server entry point (HTTP + WebSocket)
│   │   ├── socket/wsServer.js     # Bi-directional WebSocket server
│   │   ├── agent/                 # Custom Agent Engine & State Machine
│   │   │   ├── agentEngine.js     # State loop, snapshots & rollback engine
│   │   │   ├── planner.js         # Goal parser -> structured plan
│   │   │   └── llmClient.js       # Streaming reasoning & autonomous plan engine
│   │   ├── tools/                 # Tool suite (Calculator, Search, Sandbox, API)
│   │   ├── models/                # Local persistent Run storage (.runs-data)
│   │   └── routes/                # REST endpoints (/api/runs, /api/tools)
├── client/
│   ├── src/
│   │   ├── App.jsx                # Mission Control dashboard
│   │   ├── components/            # Header, GoalInput, PlanVisualizer, StepCard, ExecutionInspector, PlanEditorModal, RunHistoryDrawer
│   │   └── services/socketClient  # Reconnecting WebSocket client
```

---

## Quickstart & Running Locally

### 1. Install Dependencies
In the root directory, install server and client packages:
```bash
npm install --workspace=server
npm install --workspace=client
```

### 2. Launch Backend Server (Port 4000)
```bash
npm run dev:server
```
The server starts at `http://localhost:4000` and WebSocket listener at `ws://localhost:4000`.

### 3. Launch Frontend Client (Port 5173)
```bash
npm run dev:client
```
Open `http://localhost:5173` to interact with **Heva Agent Mission Control**.
