// Lightweight performance instrumentation used by the benchmark scripts (perf/).
// Everything is a no-op unless the page defines window.__FS_PERF__ (the benchmark
// injects it before the app starts), so normal users pay practically nothing.
//
// - onRenderCallback: passed to <Profiler onRender>. Records every React commit
//   (component tree id, phase, actualDuration = time spent rendering the subtree).
//   Real timings in a production build require the profiling build (npm run build:profile).
// - countRender(name): increments a per-component render counter, which lets us prove
//   "clicking one checkbox re-rendered 5000 rows" without React DevTools.
// - mark(name): performance.mark() wrapper for user-timing based measurements.
// - isTickerPaused(): lets the benchmark pause periodic UI timers during interaction
//   scenarios, so a click/keystroke measurement is not mixed with a timer re-render.
//   (The timer cost itself is measured separately in the "idle" scenario.)

const store = () => (typeof window !== 'undefined' ? window.__FS_PERF__ : undefined);

export function onRenderCallback(id, phase, actualDuration, baseDuration, startTime, commitTime) {
  const perf = store();
  if (!perf) return;
  perf.commits.push({ id, phase, actualDuration, baseDuration, startTime, commitTime });
}

export function countRender(name) {
  const perf = store();
  if (!perf) return;
  perf.renders[name] = (perf.renders[name] ?? 0) + 1;
}

export function mark(name) {
  if (store() && typeof performance !== 'undefined') performance.mark(name);
}

export function isTickerPaused() {
  return Boolean(store()?.pauseTicker);
}
