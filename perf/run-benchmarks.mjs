#!/usr/bin/env node
/**
 * Automated runtime benchmark of the URL Registry page (Assignment 2, Tasks 1 and 4).
 *
 * Usage:
 *   npm run build:profile                      # production build WITH React Profiler timings
 *   node perf/run-benchmarks.mjs --label baseline --runs 5
 *
 * What it does (identically for the baseline and the optimized version):
 *   1. starts the mock API (fixed latency) and `vite preview` of dist-profile/
 *   2. for every run opens a fresh headless Chrome with 4x CPU throttling
 *      (emulates a mid-range laptop; the same factor Lighthouse uses)
 *   3. executes the scenarios below and collects React Profiler commits,
 *      render counters, Long Tasks, Event Timing (interaction latency), DOM size and heap
 *   4. writes perf/results/<label>.json with every run and the MEDIAN of each metric
 *
 * Scenarios: load -> idle 5 s -> toggle 3 rows -> sort by column -> scroll -> type "kaspi".
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import puppeteer from 'puppeteer-core';
import { findChrome, median, waitForUrl, AUTH_STORAGE } from './lib.mjs';

const { values: args } = parseArgs({
  options: {
    label: { type: 'string', default: 'run' },
    runs: { type: 'string', default: '5' },
    cpu: { type: 'string', default: '4' },
    size: { type: 'string', default: '5000' },
    'trace-dir': { type: 'string' },
  },
});

const RUNS = Number(args.runs);
const CPU = Number(args.cpu);
const API_PORT = 4100;
const WEB_PORT = 4180;
const BASE = `http://localhost:${WEB_PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!existsSync('dist-profile/index.html')) {
  throw new Error('dist-profile/ not found. Run "npm run build:profile" first.');
}

// ---------- servers ----------
const children = [];
function start(cmd, cmdArgs, env) {
  const child = spawn(cmd, cmdArgs, { env: { ...process.env, ...env }, stdio: 'ignore' });
  children.push(child);
}
start('node', ['mock-server/server.js'], {
  MOCK_PORT: String(API_PORT),
  MOCK_DELAY: '50',
  REGISTRY_SIZE: args.size,
});
start('node', [
  'perf/preview-server.mjs',
  '--dir',
  'dist-profile',
  '--port',
  String(WEB_PORT),
  '--api',
  `http://localhost:${API_PORT}`,
]);
const stopAll = () => children.forEach((c) => c.kill());
process.on('exit', stopAll);
await waitForUrl(`http://localhost:${API_PORT}/api/health`);
await waitForUrl(BASE);

// ---------- in-page helpers (run inside the browser) ----------
function installObservers() {
  window.__FS_PERF__ = { commits: [], renders: {}, pauseTicker: true };
  const obs = { longtasks: [], events: [], lcp: 0 };
  window.__FS_OBS__ = obs;
  new PerformanceObserver((list) => {
    list
      .getEntries()
      .forEach((e) => obs.longtasks.push({ start: e.startTime, duration: e.duration }));
  }).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver((list) => {
    list.getEntries().forEach((e) => {
      if (e.interactionId) {
        obs.events.push({ id: e.interactionId, name: e.name, duration: e.duration });
      }
    });
  }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  new PerformanceObserver((list) => {
    const entries = list.getEntries();
    obs.lcp = entries[entries.length - 1].startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
}

function resetCounters() {
  window.__FS_PERF__.commits.length = 0;
  window.__FS_PERF__.renders = {};
  window.__FS_OBS__.longtasks.length = 0;
  window.__FS_OBS__.events.length = 0;
  window.__FS_OBS__.windowStart = performance.now();
}

function readCounters() {
  const { commits, renders } = window.__FS_PERF__;
  const { longtasks, events } = window.__FS_OBS__;
  // Interaction latency: an interaction (click / keypress) = several events with the same
  // interactionId; its latency is the longest of them (this is how INP is defined).
  const byInteraction = {};
  events.forEach((e) => {
    byInteraction[e.id] = Math.max(byInteraction[e.id] ?? 0, e.duration);
  });
  const latencies = Object.values(byInteraction);
  const commitTimes = commits.map((c) => c.actualDuration);
  return {
    commits: commits.length,
    commitTimeTotal: commitTimes.reduce((a, b) => a + b, 0),
    commitTimeMax: commitTimes.length ? Math.max(...commitTimes) : 0,
    rowRenders: renders.RegistryRow ?? 0,
    statsRenders: renders.StatsPanel ?? 0,
    longTasks: longtasks.length,
    tbt: longtasks.reduce((sum, t) => sum + Math.max(0, t.duration - 50), 0),
    interactions: latencies.length,
    // Event Timing only reports events >= 16 ms, so "no entry" means "< 16 ms".
    latencyMax: latencies.length ? Math.max(...latencies) : 16,
    latencyMean: latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : 16,
  };
}

/** Waits until React has not committed anything for `quietMs` (or timeout). */
async function settle(page, quietMs = 400, timeoutMs = 20000) {
  const started = Date.now();
  let last = -1;
  let stableSince = Date.now();
  while (Date.now() - started < timeoutMs) {
    const count = await page.evaluate(() => window.__FS_PERF__.commits.length);
    if (count !== last) {
      last = count;
      stableSince = Date.now();
    } else if (Date.now() - stableSince >= quietMs) return;
    await sleep(50);
  }
}

async function measure(page, action) {
  await page.evaluate(resetCounters);
  await action();
  await settle(page);
  return page.evaluate(readCounters);
}

// ---------- one run ----------
async function runOnce(runIndex) {
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    args: ['--no-sandbox', '--enable-precise-memory-info', '--js-flags=--expose-gc'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument((auth) => {
    Object.entries(auth).forEach(([k, v]) => localStorage.setItem(k, v));
  }, AUTH_STORAGE);
  await page.evaluateOnNewDocument(installObservers);
  const cdp = await page.createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await cdp.send('Performance.enable');

  const traceDir = args['trace-dir'];
  if (traceDir && runIndex === 0) {
    mkdirSync(traceDir, { recursive: true });
    await page.tracing.start({ path: `${traceDir}/${args.label}-load.json`, screenshots: true });
  }

  // --- Scenario 1: initial load of /registry ---
  await page.goto(`${BASE}/registry`, { waitUntil: 'load' });
  await page.waitForFunction(() => performance.getEntriesByName('registry:rendered').length > 0, {
    timeout: 120000,
    polling: 50,
  });
  await settle(page);
  if (traceDir && runIndex === 0) await page.tracing.stop();

  const load = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const rendered = performance.getEntriesByName('registry:rendered')[0].startTime;
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0;
    const scripts = performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js'));
    const c = window.__FS_PERF__.commits.map((x) => x.actualDuration);
    const lt = window.__FS_OBS__.longtasks;
    return {
      fcp,
      lcp: window.__FS_OBS__.lcp,
      domContentLoaded: nav.domContentLoadedEventEnd,
      timeToGrid: rendered,
      gridCommitMs: c.length ? Math.max(...c) : 0,
      longTasks: lt.length,
      tbt: lt.reduce((s, t) => s + Math.max(0, t.duration - 50), 0),
      longestTask: lt.length ? Math.max(...lt.map((t) => t.duration)) : 0,
      rowRenders: window.__FS_PERF__.renders.RegistryRow ?? 0,
      domNodes: document.getElementsByTagName('*').length,
      jsRequests: scripts.length,
      jsDecodedKB: scripts.reduce((s, r) => s + r.decodedBodySize, 0) / 1024,
    };
  });
  await page.evaluate(() => window.gc && window.gc());
  const { metrics } = await cdp.send('Performance.getMetrics');
  load.heapMB = metrics.find((m) => m.name === 'JSHeapUsedSize').value / 1024 / 1024;

  // --- Scenario 2: idle for 5 s (periodic timers) ---
  const idle = await measure(page, async () => {
    await page.evaluate(() => {
      window.__FS_PERF__.pauseTicker = false;
    });
    await sleep(5000);
    await page.evaluate(() => {
      window.__FS_PERF__.pauseTicker = true;
    });
  });

  // --- Scenario 3: toggle 3 row checkboxes ---
  const toggle = await measure(page, async () => {
    for (const n of [2, 4, 6]) {
      const boxes = await page.$$('input[type="checkbox"][aria-label^="Select http"]');
      await boxes[n].click();
      await settle(page, 250);
    }
  });

  // --- Scenario 4: sort by "Country" ---
  const sort = await measure(page, async () => {
    const [header] = await page.$$('xpath/.//button[starts-with(normalize-space(.), "Country")]');
    await header.click();
  });

  // --- Scenario 5: scroll the grid (60 animation frames) ---
  const scroll = await page.evaluate(resetCounters).then(() =>
    page.evaluate(
      () =>
        new Promise((resolve) => {
          const box = document.querySelector('[data-perf="registry-scroll"]');
          const frames = [];
          let last = performance.now();
          let n = 0;
          function step(ts) {
            frames.push(ts - last);
            last = ts;
            box.scrollTop += 150;
            n += 1;
            if (n < 60) requestAnimationFrame(step);
            else resolve(frames.slice(1));
          }
          requestAnimationFrame(step);
        }),
    ),
  );
  await settle(page);
  const scrollCounters = await page.evaluate(readCounters);
  const scrollResult = {
    ...scrollCounters,
    avgFrameMs: scroll.reduce((a, b) => a + b, 0) / scroll.length,
    maxFrameMs: Math.max(...scroll),
    fps: 1000 / (scroll.reduce((a, b) => a + b, 0) / scroll.length),
  };
  await page.evaluate(() => {
    document.querySelector('[data-perf="registry-scroll"]').scrollTop = 0;
  });
  await settle(page);

  // --- Scenario 6: type "kaspi" into the search box (120 ms between keys) ---
  const search = await measure(page, async () => {
    await page.click('input[type="search"]');
    await page.type('input[type="search"]', 'kaspi', { delay: 120 });
  });

  await browser.close();
  return { load, idle, toggle, sort, scroll: scrollResult, search };
}

// ---------- main ----------
const runs = [];
for (let i = 0; i < RUNS; i += 1) {
  process.stdout.write(`[${args.label}] run ${i + 1}/${RUNS}...\n`);
  runs.push(await runOnce(i));
}

// Median of every numeric metric across runs (robust to outliers like GC pauses).
const medians = {};
for (const scenario of Object.keys(runs[0])) {
  medians[scenario] = {};
  for (const metric of Object.keys(runs[0][scenario])) {
    medians[scenario][metric] = median(runs.map((r) => r[scenario][metric]));
  }
}

const gitRev = (() => {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim();
  } catch {
    return 'n/a';
  }
})();
const browserVersion = await (async () => {
  const b = await puppeteer.launch({ executablePath: findChrome(), args: ['--no-sandbox'] });
  const v = await b.version();
  await b.close();
  return v;
})();

mkdirSync('perf/results', { recursive: true });
const out = `perf/results/${args.label}.json`;
writeFileSync(
  out,
  JSON.stringify(
    {
      label: args.label,
      date: new Date().toISOString(),
      git: gitRev,
      browser: browserVersion,
      cpuThrottling: CPU,
      records: Number(args.size),
      runs: RUNS,
      medians,
      raw: runs,
    },
    null,
    2,
  ),
);
process.stdout.write(`Saved ${out}\n`);
stopAll();
process.exit(0);
