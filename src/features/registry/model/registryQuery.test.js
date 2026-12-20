import { describe, expect, it } from 'vitest';
import { computeStats, filterRecords, sortRecords, toCsv } from './registryQuery';
import { DEFAULT_FILTERS } from './columns';

const rec = (id, over = {}) => ({
  id,
  url: `https://${id}.example.com`,
  registrar: 'NameCheap',
  riskScore: 0.1,
  verdict: 'safe',
  category: 'news',
  country: 'KZ',
  ssl: 'valid',
  domainAgeDays: 100,
  lastScanned: '2026-11-01T10:00:00.000Z',
  ...over,
});

const data = [
  rec('a', { riskScore: 0.9, verdict: 'fraudulent', country: 'RU', ssl: 'none', domainAgeDays: 5 }),
  rec('b', { riskScore: 0.5, verdict: 'suspicious', lastScanned: '2026-11-20T10:00:00.000Z' }),
  rec('c', {
    url: 'https://kaspi-bonus.xyz',
    riskScore: 0.75,
    verdict: 'fraudulent',
    country: 'RU',
  }),
  rec('d'),
];

describe('registry query functions', () => {
  it('filters by search (case-insensitive), verdict and min risk together', () => {
    expect(filterRecords(data, { ...DEFAULT_FILTERS, search: 'KASPI' }).map((r) => r.id)).toEqual([
      'c',
    ]);
    expect(filterRecords(data, { ...DEFAULT_FILTERS, verdict: 'fraudulent' })).toHaveLength(2);
    expect(filterRecords(data, { ...DEFAULT_FILTERS, minRisk: 0.6 }).map((r) => r.id)).toEqual([
      'a',
      'c',
    ]);
  });

  it('sorts numbers, strings and dates in both directions without mutating input', () => {
    const copy = [...data];
    expect(sortRecords(data, { key: 'riskScore', dir: 'desc' }).map((r) => r.id)).toEqual([
      'a',
      'c',
      'b',
      'd',
    ]);
    expect(sortRecords(data, { key: 'country', dir: 'asc' })[0].country).toBe('KZ');
    expect(sortRecords(data, { key: 'lastScanned', dir: 'desc' })[0].id).toBe('b');
    expect(data).toEqual(copy);
  });

  it('computes statistics of the filtered set', () => {
    const stats = computeStats(data, { countries: ['KZ', 'RU'], categories: ['news'] });
    expect(stats.total).toBe(4);
    expect(stats.avgRisk).toBeCloseTo((0.9 + 0.5 + 0.75 + 0.1) / 4);
    expect(stats.medianRisk).toBe(0.75);
    expect(stats.verdicts).toEqual([
      { name: 'safe', count: 1 },
      { name: 'suspicious', count: 1 },
      { name: 'fraudulent', count: 2 },
    ]);
    expect(stats.byCountry[0]).toEqual({ name: 'RU', count: 2 });
    expect(stats.sslIssues).toBe(1);
    expect(stats.youngDomains).toBe(1);
  });

  it('exports CSV with escaped values', () => {
    const csv = toCsv([rec('x', { url: 'https://a.kz/?q="1"' })]);
    expect(csv.split('\n')[1]).toContain('"https://a.kz/?q=""1"""');
  });

  it('single-pass statistics match a straightforward reference implementation', () => {
    const verdicts = ['safe', 'suspicious', 'fraudulent'];
    const many = Array.from({ length: 999 }, (_, i) =>
      rec(`r${i}`, {
        riskScore: ((i * 37) % 101) / 100,
        verdict: verdicts[i % 3],
        country: ['KZ', 'RU', 'US'][i % 3 === 0 ? 0 : (i * 7) % 3],
      }),
    );
    const stats = computeStats(many, { countries: ['KZ', 'RU', 'US'], categories: ['news'] });
    const sorted = many.map((r) => r.riskScore).sort((a, b) => a - b);
    expect(stats.medianRisk).toBe(sorted[Math.floor(many.length / 2)]);
    expect(stats.verdicts.map((v) => v.count)).toEqual(
      verdicts.map((v) => many.filter((r) => r.verdict === v).length),
    );
    const riskyKz = many.filter((r) => r.country === 'KZ' && r.verdict !== 'safe').length;
    expect(stats.byCountry.find((c) => c.name === 'KZ').count).toBe(riskyKz);
  });
});
