import net from 'node:net';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    const done = (result) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(350);
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
  });
}

async function waitForBackend(port, timeoutMs = 4500) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isPortOpen(port)) return true;
    await new Promise((r) => setTimeout(r, 150));
  }
  return false;
}

const children = [];
let shuttingDown = false;

function cleanup(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    try {
      child.kill();
    } catch {}
  }
  process.exit(exitCode);
}

process.on('SIGINT', () => cleanup(0));
process.on('SIGTERM', () => cleanup(0));

async function main() {
  const backendAlreadyRunning = await isPortOpen(5000);

  if (backendAlreadyRunning) {
    console.log('[dev] Backend already listening on http://localhost:5000');
  } else {
    console.log('[dev] Starting backend server on http://localhost:5000...');
    const backend = spawn('npm', ['--prefix', 'server', 'run', 'dev'], {
      cwd: rootDir,
      stdio: 'inherit',
      shell: true,
    });
    children.push(backend);
    backend.on('exit', (code) => {
      if (!shuttingDown && code && code !== 0) {
        console.warn(`[dev] Backend process exited with code ${code}`);
      }
    });

    const ready = await waitForBackend(5000);
    if (ready) {
      console.log('[dev] Backend ready on http://localhost:5000');
    } else {
      console.warn('[dev] Backend still initializing; starting Vite frontend...');
    }
  }

  const viteArgs = ['vite', ...process.argv.slice(2)];
  const frontend = spawn('npx', viteArgs, {
    cwd: rootDir,
    stdio: 'inherit',
    shell: true,
  });
  children.push(frontend);

  frontend.on('exit', (code) => {
    cleanup(code ?? 0);
  });
}

main().catch((err) => {
  console.error('[dev] Launcher error:', err);
  cleanup(1);
});
