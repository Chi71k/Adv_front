#!/usr/bin/env node
/**
 * Lighthouse audit of the production build (Assignment 2, loading performance).
 *
 *   npm run build
 *   node perf/lighthouse.mjs --label baseline --runs 3
 *
 * Audits two pages:
 *   /login    - the first page every user opens (cold start, not authenticated)
 *   /registry - the data-intensive page (authenticated, 5000 records)
 * Settings: desktop viewport 1440x900, Lighthouse default simulated throttling
 * (Slow 4G, 4x CPU slowdown). Each page is audited N times; the run with the median
 * performance score is kept (HTML report saved for screenshots).
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import puppeteer from 'puppeteer-core';
import lighthouse from 'lighthouse';
import { AUTH_STORAGE, findChrome, waitForUrl } from './lib.mjs';

const { values: args } = parseArgs({
  options: {
    label: { type: 'string', default: 'run' },
    runs: { type: 'string', default: '3' },
  },
});
const RUNS = Number(args.runs);
const API_PORT = 4101;
const WEB_PORT = 4181;
const BASE = `http://localhost:${WEB_PORT}`;

if (!existsSync('dist/index.html')) throw new Error('dist/ not found. Run "npm run build" first.');

const children = [
  spawn('node', ['mock-server/server.js'], {
    env: { ...process.env, MOCK_PORT: String(API_PORT), MOCK_DELAY: '50' },
    stdio: 'ignore',
  }),
  spawn(
    'node',
    [
      'perf/preview-server.mjs',
      '--dir',
      'dist',
      '--port',
      String(WEB_PORT),
      '--api',
      `http://localhost:${API_PORT}`,
    ],
    { stdio: 'ignore' },
  ),
];
process.on('exit', () => children.forEach((c) => c.kill()));
await waitForUrl(`http://localhost:${API_PORT}/api/health`);
await waitForUrl(BASE);

const CONFIG = {
  extends: 'lighthouse:default',
  settings: {
    onlyCategories: ['performance'],
    formFactor: 'desktop',
    screenEmulation: {
      mobile: false,
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      disabled: false,
    },
    // keep the default simulated throttling: Slow 4G + 4x CPU slowdown
    disableStorageReset: true, // keeps the injected session in localStorage
    // The baseline /registry never becomes idle (1 s ticker re-renders 5000 rows), so the
    // audit is capped at 30 s; TBT of that page is therefore bounded by this window.
    maxWaitForLoad: 30000,
  },
};

const PAGES = [
  { name: 'login', path: '/login', auth: false },
  { name: 'registry', path: '/registry', auth: true },
];

const pick = (lhr) => {
  const a = lhr.audits;
  return {
    score: Math.round(lhr.categories.performance.score * 100),
    fcp: a['first-contentful-paint'].numericValue,
    lcp: a['largest-contentful-paint'].numericValue,
    tbt: a['total-blocking-time'].numericValue,
    si: a['speed-index'].numericValue,
    cls: a['cumulative-layout-shift'].numericValue,
    tti: a.interactive?.numericValue ?? null,
    domSize: a['dom-size']?.numericValue ?? a['dom-size-insight']?.numericValue ?? null,
    bootupMs: a['bootup-time']?.numericValue ?? null,
    mainThreadMs: a['mainthread-work-breakdown']?.numericValue ?? null,
    totalKB: a['total-byte-weight'].numericValue / 1024,
    unusedJsKB: (a['unused-javascript']?.details?.overallSavingsBytes ?? 0) / 1024,
  };
};

mkdirSync('perf/results', { recursive: true });
const summaryFile = `perf/results/lighthouse-${args.label}.json`;
// With LH_PAGES, other pages already measured in this file are kept.
const summary =
  process.env.LH_PAGES && existsSync(summaryFile)
    ? JSON.parse(readFileSync(summaryFile, 'utf-8'))
    : { label: args.label, date: new Date().toISOString(), runs: RUNS, pages: {} };

// LH_PAGES=registry limits the audit to some pages (handy while debugging).
const only = process.env.LH_PAGES?.split(',');
for (const target of PAGES.filter((p) => !only || only.includes(p.name))) {
  const results = [];
  for (let i = 0; i < RUNS; i += 1) {
    process.stdout.write(`[lighthouse ${args.label}] ${target.path} run ${i + 1}/${RUNS}\n`);
    const browser = await puppeteer.launch({
      executablePath: findChrome(),
      args: ['--no-sandbox', '--remote-debugging-port=9333'],
    });
    const page = await browser.newPage();
    // Same-origin JSON endpoint: sets localStorage WITHOUT loading (and caching) the app's JS.
    await page.goto(`${BASE}/api/health`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(
      (auth, enabled) => {
        localStorage.clear();
        if (enabled) Object.entries(auth).forEach(([k, v]) => localStorage.setItem(k, v));
      },
      AUTH_STORAGE,
      target.auth,
    );
    await page.goto('about:blank');
    const { lhr, report } = await lighthouse(
      `${BASE}${target.path}`,
      { port: 9333, output: 'html', logLevel: 'error' },
      CONFIG,
    );
    if (lhr.runtimeError)
      process.stdout.write(`  runtimeError: ${JSON.stringify(lhr.runtimeError)}\n`);
    results.push({ metrics: pick(lhr), report });
    await browser.close();
  }
  results.sort((a, b) => a.metrics.score - b.metrics.score);
  const med = results[Math.floor(results.length / 2)];
  writeFileSync(`perf/results/lighthouse-${args.label}-${target.name}.html`, med.report);
  summary.pages[target.name] = {
    runs: RUNS,
    median: med.metrics,
    all: results.map((r) => r.metrics),
  };
}

writeFileSync(summaryFile, JSON.stringify(summary, null, 2));
process.stdout.write(`Saved perf/results/lighthouse-${args.label}.json\n`);
process.exit(0);
