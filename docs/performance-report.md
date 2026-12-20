# Assignment 2 — Performance summary

The full report is submitted as a .docx. All numbers come from the scripts in `perf/`.

- Page: **URL Registry** (`/registry`), 5,000 records.
- `v1-baseline`: no optimizations. `v2-optimized`: memoization, virtualization, lazy loading.
- Headless Chrome, 4x CPU slowdown, median of 5 runs. Lighthouse: desktop, simulated Slow 4G.

## Before / after

| Scenario              | Metric                            | Before (baseline) | After (optimized) | Improvement |
| --------------------- | --------------------------------- | ----------------: | ----------------: | ----------: |
| Bundle                | Initial JS (raw) (KB)             |               778 |               328 |      +57.8% |
| Bundle                | Initial JS (gzip) (KB)            |               232 |               111 |        +52% |
| Bundle                | Number of JS chunks               |                 1 |                11 |           — |
| Lighthouse /login     | Performance score (/100)          |                98 |                99 |         +1% |
| Lighthouse /login     | First Contentful Paint (ms)       |               752 |               751 |       +0.1% |
| Lighthouse /login     | Largest Contentful Paint (ms)     |               752 |               751 |       +0.1% |
| Lighthouse /login     | Total Blocking Time (ms)          |                83 |                36 |      +56.6% |
| Lighthouse /login     | Transferred bytes (KB)            |               240 |               119 |      +50.3% |
| Lighthouse /registry  | Performance score (/100)          |                37 |                75 |       +103% |
| Lighthouse /registry  | Largest Contentful Paint (ms)     |              4957 |              3818 |        +23% |
| Lighthouse /registry  | Total Blocking Time (ms)          |             78545 |               151 |      +99.8% |
| Lighthouse /registry  | Speed Index (ms)                  |             18133 |              1395 |      +92.3% |
| Lighthouse /registry  | DOM elements                      |             90204 |               583 |      +99.4% |
| Load /registry        | Time to grid rendered (ms)        |              7388 |               785 |      +89.4% |
| Load /registry        | Grid render commit (ms)           |              3747 |               140 |      +96.3% |
| Load /registry        | Total Blocking Time (load) (ms)   |              9012 |               428 |      +95.3% |
| Load /registry        | Rows rendered on mount            |              5000 |                21 |      +99.6% |
| Load /registry        | DOM nodes                         |             90211 |               593 |      +99.3% |
| Load /registry        | JS heap after load (MB)           |              37.7 |               6.1 |      +83.9% |
| Idle 5 s              | React commits (any size)          |                 4 |                 5 |           — |
| Idle 5 s              | Row re-renders                    |             10000 |                 0 |       +100% |
| Idle 5 s              | Total commit time (ms)            |              5489 |                 2 |       +100% |
| Toggle 3 rows         | Interaction latency (max) (ms)    |              3272 |                40 |      +98.8% |
| Toggle 3 rows         | Commit time (total) (ms)          |              7228 |              18.3 |      +99.7% |
| Toggle 3 rows         | Row re-renders                    |             15000 |                63 |      +99.6% |
| Sort by column        | Interaction latency (ms)          |              7240 |                56 |      +99.2% |
| Sort by column        | Commit time (ms)                  |              2533 |                 7 |      +99.7% |
| Type "kaspi" (5 keys) | Keystroke latency (max, INP) (ms) |              3128 |               392 |      +87.5% |
| Type "kaspi" (5 keys) | Keystroke latency (mean) (ms)     |              1229 |               108 |      +91.2% |
| Type "kaspi" (5 keys) | Total Blocking Time (ms)          |              6354 |                42 |      +99.3% |
| Type "kaspi" (5 keys) | Row re-renders                    |              6903 |               105 |      +98.5% |
| Scroll 60 frames      | Average FPS (fps)                 |              32.8 |                60 |      +83.1% |
| Scroll 60 frames      | Longest frame (ms)                |               117 |              16.8 |      +85.6% |

Runtime: median of 5 runs, Chrome Chrome/158.0.8127.88, CPU throttling 4x, 5000 records.
Lighthouse: median of 5 runs (/login), 3 runs (/registry), desktop viewport, simulated Slow 4G + 4x CPU.

![Main thread during load](img/main-thread.png)
![Key metrics](img/before-after.png)

## What helped most

1. **Virtualization (react-window)** — DOM 90k → ~600 elements, sorting 7 s → 56 ms, smooth scrolling.
2. **Memoization (React.memo + useCallback + useMemo)** — a click no longer re-renders 5,000 rows;
   `React.memo` only works together with `useCallback`.
3. **Lazy loading (React.lazy + Suspense)** — half as much JavaScript for the first screen.

## Trade-offs

Memoization adds dependency lists to keep correct; useMemo keeps extra copies in memory; virtualization
breaks the browser's Ctrl+F and needs fixed row heights; each lazy page costs one more request.

![Lighthouse](img/lighthouse.png)
![Bundle](img/treemap.png)
