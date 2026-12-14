import { describe, expect, it } from 'vitest';
import { computeRiskScore, levenshtein } from './scoring.js';

const triggered = (result) => result.features.filter((f) => f.triggered).map((f) => f.key);

describe('computeRiskScore (mock ML heuristic)', () => {
  it('gives an official HTTPS domain a zero score', () => {
    const result = computeRiskScore('https://kaspi.kz/shop');
    expect(result.riskScore).toBe(0);
    expect(result.label).toBe('safe');
  });

  it('flags brand impersonation on a suspicious TLD as fraudulent', () => {
    const result = computeRiskScore('https://halyk-bonus-verify.xyz/account');
    expect(triggered(result)).toEqual(
      expect.arrayContaining(['suspiciousTld', 'keywords', 'typosquatting']),
    );
    expect(result.riskScore).toBeCloseTo(0.85);
    expect(result.label).toBe('fraudulent');
  });

  it('score equals the sum of feature contributions (explainable)', () => {
    const result = computeRiskScore('http://192.168.10.24/halyk/secure-login');
    const sum = result.features.reduce((acc, f) => acc + f.contribution, 0);
    expect(result.riskScore).toBeCloseTo(sum);
    expect(result.label).toBe('suspicious');
  });

  it('levenshtein detects one-letter typosquatting', () => {
    expect(levenshtein('kaspl.kz', 'kaspi.kz')).toBe(1);
  });
});
