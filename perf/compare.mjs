#!/usr/bin/env node
/**
 * Builds the before/after comparison table (Assignment 2, Task 4).
 *   node perf/compare.mjs --before baseline --after optimized
 * Improvement % = (before - after) / before * 100  (positive = better, for "lower is better"
 * metrics). For "higher is better" metrics (Lighthouse score, FPS) the sign is inverted.
 * Output: perf/results/comparison.md (+ .json).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { values: args } = parseArgs({
  options: {
    before: { type: 'string', default: 'baseline' },
    after: { type: 'string', default: 'optimized' },
  },
});
const read = (f) => JSON.parse(readFileSync(`perf/results/${f}`, 'utf-8'));
const R = { b: read(`${args.before}.json`), a: read(`${args.after}.json`) };
const L = { b: read(`lighthouse-${args.before}.json`), a: read(`lighthouse-${args.after}.json`) };
const B = { b: read(`bundle-${args.before}.json`), a: read(`bundle-${args.after}.json`) };

// [group, metric label, unit, getter, higherIsBetter]
const rt = (s, m) => (x) => x.medians[s][m];
const lh = (p, m) => (x) => x.pages[p].median[m];
const bu = (m) => (x) => x[m];
const ROWS = [
  ['Bundle', 'Initial JS (raw)', 'KB', B, bu('initialRawKB')],
  ['Bundle', 'Initial JS (gzip)', 'KB', B, bu('initialGzipKB')],
  ['Bundle', 'Number of JS chunks', '', B, bu('chunks'), 'neutral'],
  ['Lighthouse /login', 'Performance score', '/100', L, lh('login', 'score'), 'higher'],
  ['Lighthouse /login', 'First Contentful Paint', 'ms', L, lh('login', 'fcp')],
  ['Lighthouse /login', 'Largest Contentful Paint', 'ms', L, lh('login', 'lcp')],
  ['Lighthouse /login', 'Total Blocking Time', 'ms', L, lh('login', 'tbt')],
  ['Lighthouse /login', 'Transferred bytes', 'KB', L, lh('login', 'totalKB')],
  ['Lighthouse /registry', 'Performance score', '/100', L, lh('registry', 'score'), 'higher'],
  ['Lighthouse /registry', 'Largest Contentful Paint', 'ms', L, lh('registry', 'lcp')],
  ['Lighthouse /registry', 'Total Blocking Time', 'ms', L, lh('registry', 'tbt')],
  ['Lighthouse /registry', 'Speed Index', 'ms', L, lh('registry', 'si')],
  ['Lighthouse /registry', 'DOM elements', '', L, lh('registry', 'domSize')],
  ['Load /registry', 'Time to grid rendered', 'ms', R, rt('load', 'timeToGrid')],
  ['Load /registry', 'Grid render commit', 'ms', R, rt('load', 'gridCommitMs')],
  ['Load /registry', 'Total Blocking Time (load)', 'ms', R, rt('load', 'tbt')],
  ['Load /registry', 'Rows rendered on mount', '', R, rt('load', 'rowRenders')],
  ['Load /registry', 'DOM nodes', '', R, rt('load', 'domNodes')],
  ['Load /registry', 'JS heap after load', 'MB', R, rt('load', 'heapMB')],
  ['Idle 5 s', 'React commits (any size)', '', R, rt('idle', 'commits'), 'neutral'],
  ['Idle 5 s', 'Row re-renders', '', R, rt('idle', 'rowRenders')],
  ['Idle 5 s', 'Total commit time', 'ms', R, rt('idle', 'commitTimeTotal')],
  ['Toggle 3 rows', 'Interaction latency (max)', 'ms', R, rt('toggle', 'latencyMax')],
  ['Toggle 3 rows', 'Commit time (total)', 'ms', R, rt('toggle', 'commitTimeTotal')],
  ['Toggle 3 rows', 'Row re-renders', '', R, rt('toggle', 'rowRenders')],
  ['Sort by column', 'Interaction latency', 'ms', R, rt('sort', 'latencyMax')],
  ['Sort by column', 'Commit time', 'ms', R, rt('sort', 'commitTimeTotal')],
  ['Type "kaspi" (5 keys)', 'Keystroke latency (max, INP)', 'ms', R, rt('search', 'latencyMax')],
  ['Type "kaspi" (5 keys)', 'Keystroke latency (mean)', 'ms', R, rt('search', 'latencyMean')],
  ['Type "kaspi" (5 keys)', 'Total Blocking Time', 'ms', R, rt('search', 'tbt')],
  ['Type "kaspi" (5 keys)', 'Row re-renders', '', R, rt('search', 'rowRenders')],
  ['Scroll 60 frames', 'Average FPS', 'fps', R, rt('scroll', 'fps'), 'higher'],
  ['Scroll 60 frames', 'Longest frame', 'ms', R, rt('scroll', 'maxFrameMs')],
];

const fmt = (v) =>
  Math.abs(v) >= 100 ? Math.round(v).toString() : (Math.round(v * 10) / 10).toString();
const rows = ROWS.map(([group, metric, unit, src, get, kind]) => {
  const before = get(src.b);
  const after = get(src.a);
  let improvement = null;
  if (kind !== 'neutral' && before) {
    improvement =
      kind === 'higher' ? ((after - before) / before) * 100 : ((before - after) / before) * 100;
  }
  return { group, metric, unit, before, after, improvement };
});

const md = [
  `| Scenario | Metric | Before (${args.before}) | After (${args.after}) | Improvement |`,
  '|---|---|---:|---:|---:|',
  ...rows.map(
    (r) =>
      `| ${r.group} | ${r.metric}${r.unit ? ` (${r.unit})` : ''} | ${fmt(r.before)} | ${fmt(r.after)} | ${
        r.improvement === null ? '—' : `${r.improvement > 0 ? '+' : ''}${fmt(r.improvement)}%`
      } |`,
  ),
  '',
  `Runtime: median of ${R.b.runs} runs, Chrome ${R.b.browser}, CPU throttling ${R.b.cpuThrottling}x, ${R.b.records} records.`,
  `Lighthouse: median of ${Object.entries(L.b.pages)
    .map(([page, v]) => `${v.runs ?? L.b.runs} runs (/${page})`)
    .join(', ')}, desktop viewport, simulated Slow 4G + 4x CPU.`,
].join('\n');

writeFileSync('perf/results/comparison.md', `${md}\n`);
writeFileSync('perf/results/comparison.json', JSON.stringify(rows, null, 2));
process.stdout.write(`${md}\n`);
