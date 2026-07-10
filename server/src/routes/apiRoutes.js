import express from 'express';
import { runRepository } from '../models/runRepository.js';
import { listAvailableTools, getTool } from '../tools/index.js';

const router = express.Router();

router.get('/runs', (req, res) => {
  const runs = runRepository.getAllRuns();
  res.json({ success: true, runs });
});

router.get('/runs/:id', (req, res) => {
  const run = runRepository.getRun(req.params.id);
  if (!run) {
    return res.status(404).json({ success: false, error: 'Run not found' });
  }
  res.json({ success: true, run });
});

router.delete('/runs/:id', (req, res) => {
  const success = runRepository.deleteRun(req.params.id);
  res.json({ success });
});

router.get('/tools', (req, res) => {
  res.json({ success: true, tools: listAvailableTools() });
});

router.post('/tools/:name/execute', async (req, res) => {
  try {
    const { name } = req.params;
    const toolInstance = getTool(name);
    if (!toolInstance) {
      return res.status(404).json({ success: false, error: `Tool "${name}" not found in registry.` });
    }
    const output = await toolInstance.execute(req.body || {});
    res.json({ success: true, tool: name, output });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;

