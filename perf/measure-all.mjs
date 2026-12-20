#!/usr/bin/env node
/**
 * One command for the full measurement of the current version:
 *   npm run perf -- --label baseline     (or --label optimized)
 * 1. production build + bundle treemap  -> bundle-<label>.json / -treemap.html
 * 2. Lighthouse (login + registry)      -> lighthouse-<label>.json / .html
 * 3. profiling build + runtime scenarios -> <label>.json, Chrome trace of the load
 */
import { execSync } from 'node:child_process';
import { parseArgs } from 'node:util';

const { values: args } = parseArgs({
  options: {
    label: { type: 'string', default: 'current' },
    runs: { type: 'string', default: '5' },
    'lh-runs': { type: 'string', default: '3' },
  },
});
const run = (cmd, env = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } });

run('npx vite build', { ANALYZE: args.label });
run(`node perf/bundle-report.mjs --label ${args.label}`);
run(`node perf/lighthouse.mjs --label ${args.label} --runs ${args['lh-runs']}`);
run('npx vite build --mode profile');
run(
  `node perf/run-benchmarks.mjs --label ${args.label} --runs ${args.runs} --trace-dir perf/results/traces`,
);
