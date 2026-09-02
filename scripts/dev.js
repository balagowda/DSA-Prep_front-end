import { spawn } from 'node:child_process';

/**
 * Runs the API server and Vite together, and takes both down on Ctrl-C.
 * If one dies, the other is stopped too — otherwise you are left with half a
 * running app and no obvious sign of which half went missing.
 */
const processes = [
  { name: 'API server', child: spawn('node', ['server/index.js'], { stdio: 'inherit' }) },
  { name: 'Vite', child: spawn('npx', ['vite'], { stdio: 'inherit' }) }
];

let shuttingDown = false;

function shutdown(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const { child } of processes) {
    if (!child.killed) child.kill('SIGTERM');
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

for (const { name, child } of processes) {
  child.on('error', (err) => {
    console.error(`\n  Could not start ${name}: ${err.message}\n`);
    shutdown(1);
  });
  child.on('exit', (code) => {
    if (shuttingDown) return;
    if (code) console.error(`\n  ${name} stopped (exit code ${code}). Shutting down the rest.\n`);
    shutdown(code ?? 0);
  });
}
