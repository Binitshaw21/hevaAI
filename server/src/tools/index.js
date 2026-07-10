import { calculatorTool } from './calculatorTool.js';
import { webSearchTool } from './webSearchTool.js';
import { codeSandboxTool } from './codeSandboxTool.js';
import { httpInspectorTool } from './httpInspectorTool.js';

export const toolRegistry = {
  [calculatorTool.name]: calculatorTool,
  [webSearchTool.name]: webSearchTool,
  [codeSandboxTool.name]: codeSandboxTool,
  [httpInspectorTool.name]: httpInspectorTool
};

export function getTool(name) {
  return toolRegistry[name] || null;
}

export function listAvailableTools() {
  return Object.values(toolRegistry).map(t => ({
    name: t.name,
    description: t.description
  }));
}
