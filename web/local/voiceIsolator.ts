import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin, PreviewServer, ViteDevServer } from 'vite';

const cache = fileURLToPath(new URL('../../.cache/voice-isolator/', import.meta.url));
const runner = fileURLToPath(new URL('./isolator.py', import.meta.url));
const python = cache + 'venv/bin/python';
const maxBytes = 10 * 60 * 48000 * 4;

function configure(server: ViteDevServer | PreviewServer) {
  let active: { id: string, child: ChildProcess } | undefined;
  server.httpServer?.once('close', () => active?.child.kill());
  server.middlewares.use((req, res, next) => {
    if (req.url !== '/__nnnoiseless/voice-isolator') return next();
    res.setHeader('Cache-Control', 'no-store');
    const reject = (status: number) => { res.writeHead(status).end(); };
    const { host, origin } = req.headers;
    if (!host || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
        !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '')) {
      return reject(403);
    }
    const installed = [python, cache + 'pipeline.py', cache + 'model.onnx'].every(existsSync);
    if (req.method === 'GET') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ installed }));
      return;
    }
    if (origin !== 'http://' + host && origin !== 'https://' + host) return reject(403);
    const id = req.headers['x-isolator-job'];
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return reject(400);
    if (req.method === 'DELETE') {
      if (active?.id === id) {
        active.child.kill();
        active = undefined;
      }
      res.writeHead(204).end();
      return;
    }
    if (req.method !== 'POST') return reject(405);
    if (!installed) return reject(503);
    if (req.headers['content-type'] !== 'application/octet-stream') return reject(415);
    const size = Number(req.headers['content-length']);
    if (!Number.isSafeInteger(size) || size <= 0 || size % 4) return reject(400);
    if (size > maxBytes) return reject(413);
    if (active) return reject(409);

    const child = spawn(python, ['-I', '-B', runner, String(size)], { stdio: ['pipe', 'pipe', 'inherit'] });
    active = { id, child };
    res.on('close', () => {
      if (active?.child !== child) return;
      active = undefined;
      child.kill();
    });
    child.on('error', err => console.error('Voice Isolator', err));
    child.stdin.on('error', () => child.kill());
    req.pipe(child.stdin);
    res.setHeader('Content-Type', 'application/octet-stream');
    let written = 0;
    child.stdout.on('data', data => { written += data.length; });
    child.stdout.pipe(res, { end: false });
    child.on('close', code => {
      if (active?.child === child) active = undefined;
      if (res.destroyed) return;
      if (code === 0 && written === size) res.end();
      else if (res.headersSent) res.destroy();
      else reject(500);
    });
  });
}

export const voiceIsolator: Plugin = {
  name: 'local-voice-isolator',
  configureServer: configure,
  configurePreviewServer: configure,
};
