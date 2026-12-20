#!/usr/bin/env node
/**
 * Bundle size report of dist/ (Assignment 2, Task 3 "analyze the generated bundles").
 *
 *   ANALYZE=baseline npm run build      # also writes the treemap HTML
 *   node perf/bundle-report.mjs --label baseline
 *
 * "Initial JS" = scripts the browser must download before the first screen:
 * <script type="module"> + <link rel="modulepreload"> in index.html.
 * Lazy chunks are downloaded later, only when their route/component is needed.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { parseArgs } from 'node:util';

const { values: args } = parseArgs({ options: { label: { type: 'string', default: 'run' } } });
const html = readFileSync('dist/index.html', 'utf-8');
const initial = new Set(
  [...html.matchAll(/(?:src|href)="\/assets\/([^"]+\.js)"/g)].map((m) => m[1]),
);

const kb = (n) => Math.round((n / 1024) * 10) / 10;
const chunks = readdirSync('dist/assets')
  .filter((f) => f.endsWith('.js'))
  .map((file) => {
    const raw = readFileSync(`dist/assets/${file}`);
    return {
      file,
      rawKB: kb(raw.length),
      gzipKB: kb(gzipSync(raw, { level: 9 }).length),
      initial: initial.has(file),
    };
  })
  .sort((a, b) => b.rawKB - a.rawKB);

const sum = (list, key) => Math.round(list.reduce((s, c) => s + c[key], 0) * 10) / 10;
const init = chunks.filter((c) => c.initial);
const report = {
  label: args.label,
  chunks: chunks.length,
  totalRawKB: sum(chunks, 'rawKB'),
  totalGzipKB: sum(chunks, 'gzipKB'),
  initialRawKB: sum(init, 'rawKB'),
  initialGzipKB: sum(init, 'gzipKB'),
  largestChunkKB: chunks[0]?.rawKB ?? 0,
  files: chunks,
};
mkdirSync('perf/results', { recursive: true });
writeFileSync(`perf/results/bundle-${args.label}.json`, JSON.stringify(report, null, 2));
console.table(chunks);
process.stdout.write(
  `initial JS: ${report.initialRawKB} KB (${report.initialGzipKB} KB gzip), total: ${report.totalRawKB} KB in ${report.chunks} chunks\n`,
);
