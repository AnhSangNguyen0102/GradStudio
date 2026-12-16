import { spawn } from 'node:child_process';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverEntry = path.resolve(__dirname, '../src/index.js');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

function startServer(envOverrides, timeoutMs = 2000) {
  return new Promise((resolve) => {
    const env = { PATH: process.env.PATH, ...envOverrides };
    // Run from a temp directory so any local server/.env cannot leak JWT_SECRET.
    const child = spawn(process.execPath, [serverEntry], {
      cwd: os.tmpdir(),
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const done = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
      if (stdout.includes('listening on port')) {
        done({ started: true, code: null, stdout, stderr, child });
      }
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('exit', (code) => {
      done({ started: false, code, stdout, stderr, child });
    });

    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      done({ started: false, timedOut: true, code: null, stdout, stderr, child });
    }, timeoutMs);
  });
}

describe('S2 — No secret in code, JWT_SECRET required', () => {
  it('S2 server refuses to start without JWT_SECRET and starts when JWT_SECRET is set', async () => {
    const port1 = await getFreePort();
    const missing = await startServer({ PORT: String(port1) });
    if (missing.started) missing.child.kill('SIGTERM');

    expect(missing.started).toBe(false);
    expect(missing.timedOut).not.toBe(true);
    expect(missing.code).not.toBe(0);
    expect(`${missing.stdout}\n${missing.stderr}`).toMatch(/JWT_SECRET/i);

    const port2 = await getFreePort();
    const running = await startServer({
      PORT: String(port2),
      JWT_SECRET: 'test-only-jwt-secret-not-a-real-secret',
    });

    try {
      expect(running.started).toBe(true);
      const res = await fetch(`http://127.0.0.1:${port2}/api/khong-ton-tai`);
      expect(res.status).toBe(404);
      const body = await res.json();
      expect(body.error.code).toBe('NOT_FOUND');
    } finally {
      running.child.kill('SIGTERM');
    }
  });
});
