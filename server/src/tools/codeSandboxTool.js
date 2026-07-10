import vm from 'vm';

export const codeSandboxTool = {
  name: 'codeSandbox',
  description: 'Executes custom JavaScript code in a secure sandboxed VM context to process data, format reports, or compute algorithms.',
  execute: async ({ code, inputData = {} }) => {
    try {
      if (!code) {
        throw new Error('Code argument is required.');
      }

      const sandbox = {
        inputData,
        output: null,
        console: {
          logs: [],
          log: (...args) => sandbox.console.logs.push(args.join(' ')),
          error: (...args) => sandbox.console.logs.push('[ERROR] ' + args.join(' '))
        },
        Math,
        JSON,
        Date
      };

      vm.createContext(sandbox);

      const wrappedCode = `
        (() => {
          ${code}
        })();
      `;

      const startTime = Date.now();
      vm.runInContext(wrappedCode, sandbox, { timeout: 2000 });
      const durationMs = Date.now() - startTime;

      return {
        success: true,
        durationMs,
        output: sandbox.output,
        logs: sandbox.console.logs,
        summary: `Code executed successfully in ${durationMs}ms. Output: ${JSON.stringify(sandbox.output || 'Completed')}`
      };
    } catch (err) {
      return {
        success: false,
        error: err.message,
        summary: `Sandbox execution failed: ${err.message}`
      };
    }
  }
};
