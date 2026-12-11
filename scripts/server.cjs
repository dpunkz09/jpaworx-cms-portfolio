'use strict';
const { spawn } = require('node:child_process');
const { resolve } = require('node:path');
const { resolveServerConfig } = require('./server-config.cjs');

const cwd = resolve(__dirname, '..');
const [command, ...extra] = process.argv.slice(2);
if (!['dev', 'start'].includes(command)) {
  console.error('Usage: node scripts/server.cjs dev|start [Next.js options]');
  process.exit(1);
}
const mode = command === 'dev' ? 'development' : 'production';
let child;
try {
  const { port, host } = resolveServerConfig({ cwd, mode });
  // Launch the local Next.js binary without a shell (Windows and Linux).
  const cli = require.resolve('next/dist/bin/next', { paths: [cwd] });
  child = spawn(process.execPath, [cli, command, '--port', String(port), '--hostname', host, ...extra], {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: mode, PORT: String(port), BIND_HOST: host },
    windowsHide: true,
  });
} catch (error) {
  console.error(`[JPAWORX] ${error.message}`);
  process.exit(1);
}
// PM2 sends SIGINT during shutdown. Forward it and SIGTERM to Next.js,
// preserving the child's exit status and allowing it to finish cleanup.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => { if (child.exitCode === null && child.signalCode === null) child.kill(signal); });
}
child.once('error', error => {
  console.error(`[JPAWORX] Could not start Next.js: ${error.message}`);
  process.exitCode = 1;
});
child.once('exit', (code, signal) => {
  process.exitCode = code ?? (signal === 'SIGINT' ? 130 : signal === 'SIGTERM' ? 143 : 1);
});
