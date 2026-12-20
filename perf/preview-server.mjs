#!/usr/bin/env node
/**
 * Minimal production-like static server for benchmarks:
 *  - serves a build folder (dist/ or dist-profile/) with gzip, like a real CDN/nginx would
 *    (vite preview sends uncompressed files, which would distort transfer sizes);
 *  - long-term caching for hashed /assets/* files;
 *  - SPA fallback to index.html;
 *  - forwards /api/* to the mock server, gzip-compressing JSON like a real API gateway would
 *    (the 5000-record registry is ~2 MB raw, ~0.3 MB gzip).
 *
 * node perf/preview-server.mjs --dir dist --port 4180 --api http://localhost:4100
 */
import express from 'express';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { parseArgs } from 'node:util';

const { values: args } = parseArgs({
  options: {
    dir: { type: 'string', default: 'dist' },
    port: { type: 'string', default: '4180' },
    api: { type: 'string', default: 'http://localhost:4000' },
  },
});

const ROOT = resolve(args.dir);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};
const cache = new Map();

function load(file) {
  if (!cache.has(file)) {
    const raw = readFileSync(file);
    cache.set(file, { raw, gz: gzipSync(raw, { level: 9 }) });
  }
  return cache.get(file);
}

const app = express();

app.use('/api', express.raw({ type: '*/*' }), async (req, res) => {
  const upstream = await fetch(args.api + req.originalUrl, {
    method: req.method,
    headers: {
      'content-type': req.headers['content-type'] ?? 'application/json',
      authorization: req.headers.authorization ?? '',
    },
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : req.body,
  });
  const body = Buffer.from(await upstream.arrayBuffer());
  res.status(upstream.status);
  res.set('content-type', upstream.headers.get('content-type') ?? 'application/json');
  if (body.length > 1024 && (req.headers['accept-encoding'] ?? '').includes('gzip')) {
    res.set('content-encoding', 'gzip');
    res.send(gzipSync(body, { level: 6 }));
  } else res.send(body);
});

app.get('*', (req, res) => {
  let file = join(ROOT, decodeURIComponent(req.path));
  if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) {
    file = join(ROOT, 'index.html'); // SPA fallback
  }
  const { raw, gz } = load(file);
  const ext = extname(file);
  res.set('content-type', TYPES[ext] ?? 'application/octet-stream');
  res.set(
    'cache-control',
    req.path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  );
  if ((req.headers['accept-encoding'] ?? '').includes('gzip') && ext !== '.png') {
    res.set('content-encoding', 'gzip');
    res.send(gz);
  } else res.send(raw);
});

app.listen(Number(args.port), () => {
  process.stdout.write(`Serving ${ROOT} on http://localhost:${args.port} (api -> ${args.api})\n`);
});
