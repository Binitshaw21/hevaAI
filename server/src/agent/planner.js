import { llmClient } from './llmClient.js';

export async function createPlan(goal, extraInstructions = '') {
  if (!goal || typeof goal !== 'string') {
    throw new Error('Goal must be a non-empty string.');
  }
  const rawPlan = await llmClient.generatePlan(goal, extraInstructions);
  return rawPlan.map((step, index) => ({
    id: step.id || `step_${index + 1}`,
    title: step.title || `Step ${index + 1}`,
    description: step.description || '',
    tool: step.tool || 'none',
    arguments: step.arguments || {},
    status: 'pending',
    output: null,
    error: null
  }));
}
