import { describe, expect, it } from 'vitest';
import reducer, { createCase } from './casesSlice';
import { DEFAULT_FILTERS, parseFilters } from './filters';
import { selectFilteredCases, selectWorkload } from './selectors';
import { canTransition, getNextStatuses } from './workflow';

const makeCase = (id, overrides = {}) => ({
  id,
  url: `https://${id}.example.xyz`,
  riskScore: 0.8,
  label: 'fraudulent',
  status: 'new',
  createdAt: `2026-12-1${id.length}T10:00:00.000Z`,
  ...overrides,
});

describe('cases reducer', () => {
  it('adds a created case to the normalized state', () => {
    const action = { type: createCase.fulfilled.type, payload: makeCase('c1') };
    const state = reducer(undefined, action);
    expect(state.ids).toEqual(['c1']);
    expect(state.entities.c1.status).toBe('new');
    expect(state.mutation.status).toBe('succeeded');
  });
});

describe('selectFilteredCases (memoized selector)', () => {
  const base = reducer(undefined, { type: '@@init' });
  const withCases = [makeCase('a', { status: 'new' }), makeCase('bb', { status: 'in_review' })]
    .map((payload) => ({ type: createCase.fulfilled.type, payload }))
    .reduce(reducer, base);

  it('filters by status', () => {
    const filters = parseFilters(new URLSearchParams('status=in_review'));
    expect(selectFilteredCases({ cases: withCases }, filters).map((c) => c.id)).toEqual(['bb']);
  });

  it('ignores wrong values in the URL', () => {
    expect(parseFilters(new URLSearchParams('status=hacked&risk=1'))).toEqual(DEFAULT_FILTERS);
  });

  it('counts open cases per person', () => {
    const cases = { ...withCases, analysts: [{ id: 'u1', name: 'Ann' }] };
    expect(selectWorkload({ cases })).toEqual([
      { id: 'u1', name: 'Ann', open: 0, closed: 0 },
      { id: 'none', name: 'Unassigned', open: 2, closed: 0 },
    ]);
  });

  it('returns the same reference when inputs did not change', () => {
    const state = { cases: withCases };
    const first = selectFilteredCases(state, DEFAULT_FILTERS);
    expect(selectFilteredCases(state, DEFAULT_FILTERS)).toBe(first);
  });
});

describe('case workflow', () => {
  it('allows only defined transitions', () => {
    expect(getNextStatuses('in_review')).toEqual(['confirmed_fraud', 'false_positive']);
    expect(canTransition('new', 'confirmed_fraud')).toBe(false);
    expect(canTransition('confirmed_fraud', 'new')).toBe(false);
  });
});
