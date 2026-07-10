import { spawn } from 'child_process';
import process from 'process';

console.log('========================================================');
console.log('  STARTING HEVA AI MISSION CONTROL (SERVER & CLIENT)');
console.log('========================================================');

const runProcess = (name, command, args, colorCode) => {
  const child = spawn(command, args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true,
    env: { ...process.env, FORCE_COLOR: '1' }
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach(line => {
      if (line) console.log(`\x1b[${colorCode}m[${name}]\x1b[0m ${line}`);
    });
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach(line => {
      if (line) console.error(`\x1b[31m[${name} ERROR]\x1b[0m ${line}`);
    });
  });

  child.on('exit', (code) => {
    console.log(`[${name}] process exited with code ${code}`);
  });

  return child;
};

// Start Backend Server (Port 4000)
const serverProcess = runProcess('SERVER', 'npm', ['run', 'dev:server'], '36'); // Cyan

// Start Frontend Client (Port 5173)
const clientProcess = runProcess('CLIENT', 'npm', ['run', 'dev:client'], '35'); // Magenta

process.on('SIGINT', () => {
  console.log('\n[HEVA AI] Shutting down Server and Client...');
  serverProcess.kill('SIGINT');
  clientProcess.kill('SIGINT');
  process.exit(0);
});
