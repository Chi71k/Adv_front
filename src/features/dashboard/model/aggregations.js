// Pure aggregation functions: arrays in -> chart-ready data out.
// No Redux, no React, no Date.now() - so they are trivial to unit-test.
import { CASE_STATUS, CASE_STATUS_LABELS, RISK_LABELS } from '@/shared/lib/constants';

const DAY_MS = 24 * 60 * 60 * 1000;
const toDay = (iso) => iso.slice(0, 10); // "2026-12-14"

export function computeKpis(scans, openCases) {
  const total = scans.length;
  const fraudulent = scans.filter((s) => s.label === RISK_LABELS.FRAUDULENT).length;
  const scoreSum = scans.reduce((sum, s) => sum + s.riskScore, 0);
  return {
    totalScans: total,
    fraudShare: total ? fraudulent / total : 0,
    openCases,
    avgRiskScore: total ? scoreSum / total : 0,
  };
}

/** Scans and fraudulent detections per day for the last `days` days of the data. */
export function detectionsByDay(scans, days = 14) {
  if (scans.length === 0) return [];
  const last = Math.max(...scans.map((s) => Date.parse(toDay(s.createdAt))));
  const buckets = new Map();
  for (let i = days - 1; i >= 0; i -= 1) {
    buckets.set(new Date(last - i * DAY_MS).toISOString().slice(0, 10), {
      scans: 0,
      fraudulent: 0,
    });
  }
  scans.forEach((s) => {
    const bucket = buckets.get(toDay(s.createdAt));
    if (!bucket) return;
    bucket.scans += 1;
    if (s.label === RISK_LABELS.FRAUDULENT) bucket.fraudulent += 1;
  });
  return [...buckets].map(([day, counts]) => ({ day: day.slice(5), ...counts }));
}

/** Histogram of risk scores in 10 bins: 0.0-0.1, ..., 0.9-1.0. */
export function riskHistogram(scans) {
  const bins = Array.from({ length: 10 }, (_, i) => ({
    range: `${(i / 10).toFixed(1)}–${((i + 1) / 10).toFixed(1)}`,
    count: 0,
  }));
  scans.forEach((s) => {
    bins[Math.min(Math.floor(s.riskScore * 10), 9)].count += 1;
  });
  return bins;
}

const tldOf = (host = '') =>
  /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ? 'IP address' : `.${host.split('.').pop()}`;

/** Most frequent top-level domains among risky (non-safe) scans. */
export function topTlds(scans, limit = 5) {
  const counts = {};
  scans
    .filter((s) => s.label !== RISK_LABELS.SAFE)
    .forEach((s) => {
      const tld = tldOf(s.host);
      counts[tld] = (counts[tld] ?? 0) + 1;
    });
  return Object.entries(counts)
    .map(([tld, count]) => ({ tld, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function caseStatusBreakdown(cases) {
  return Object.values(CASE_STATUS).map((status) => ({
    status,
    name: CASE_STATUS_LABELS[status],
    value: cases.filter((c) => c.status === status).length,
  }));
}
