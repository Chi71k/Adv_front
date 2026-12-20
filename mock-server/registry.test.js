import { describe, expect, it } from 'vitest';
import { generateRegistry } from './registry.js';

describe('generateRegistry', () => {
  it('creates the requested number of records with unique ids and urls', () => {
    const records = generateRegistry(2500);
    expect(records).toHaveLength(2500);
    expect(new Set(records.map((r) => r.id)).size).toBe(2500);
    expect(new Set(records.map((r) => r.url)).size).toBe(2500);
  });

  it('is deterministic (same seed -> same data), which keeps benchmarks comparable', () => {
    expect(generateRegistry(50)).toEqual(generateRegistry(50));
  });

  it('contains all three verdicts', () => {
    const verdicts = new Set(generateRegistry(1000).map((r) => r.verdict));
    expect(verdicts).toEqual(new Set(['safe', 'suspicious', 'fraudulent']));
  });
});
