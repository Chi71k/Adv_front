import { describe, expect, it } from 'vitest';
import { computeKpis, riskHistogram, topTlds } from './aggregations';

const scans = [
  { riskScore: 0.85, label: 'fraudulent', host: 'a.xyz' },
  { riskScore: 0.6, label: 'suspicious', host: '10.0.0.1' },
  { riskScore: 0.0, label: 'safe', host: 'kaspi.kz' },
  { riskScore: 0.75, label: 'fraudulent', host: 'b.xyz' },
];

describe('dashboard aggregations', () => {
  it('computes KPIs from scans and open cases', () => {
    expect(computeKpis(scans, 3)).toEqual({
      totalScans: 4,
      fraudShare: 0.5,
      openCases: 3,
      avgRiskScore: 0.55,
    });
  });

  it('puts every score into one of 10 bins', () => {
    const bins = riskHistogram(scans);
    expect(bins).toHaveLength(10);
    expect(bins.reduce((n, b) => n + b.count, 0)).toBe(4);
  });

  it('ranks TLDs of risky scans only', () => {
    expect(topTlds(scans)).toEqual([
      { tld: '.xyz', count: 2 },
      { tld: 'IP address', count: 1 },
    ]);
  });
});
