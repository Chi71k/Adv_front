// Shared helpers of the benchmark scripts.
import { existsSync } from 'node:fs';

// Fake session of the test analyst (same format as features/auth/model/session.js).
export const AUTH_STORAGE = {
  'fraudshield:token': JSON.stringify('mock-token-u1'),
  'fraudshield:user': JSON.stringify({
    id: 'u1',
    email: 'analyst@fraudshield.kz',
    name: 'Aruzhan Analyst',
    role: 'analyst',
  }),
};

/** Chrome executable: CHROME_PATH env or the usual install locations. */
export function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error('Chrome not found. Set CHROME_PATH to chrome executable.');
  return found;
}

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export async function waitForUrl(url, timeoutMs = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timeout waiting for ${url}`);
}
