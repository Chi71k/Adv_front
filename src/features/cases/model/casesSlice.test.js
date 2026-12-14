import { describe, expect, it } from 'vitest';
import reducer, { createCase, filtersChanged } from './casesSlice';
import { selectFilteredCases } from './selectors';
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

  it('merges filter changes without touching other filters', () => {
    const state = reducer(undefined, filtersChanged({ status: 'in_review' }));
    expect(state.filters).toEqual({ status: 'in_review', risk: 'all', search: '' });
  });
});

describe('selectFilteredCases (memoized selector)', () => {
  const base = reducer(undefined, { type: '@@init' });
  const withCases = [makeCase('a', { status: 'new' }), makeCase('bb', { status: 'in_review' })]
    .map((payload) => ({ type: createCase.fulfilled.type, payload }))
    .reduce(reducer, base);

  it('filters by status', () => {
    const state = { cases: reducer(withCases, filtersChanged({ status: 'in_review' })) };
    expect(selectFilteredCases(state).map((c) => c.id)).toEqual(['bb']);
  });

  it('returns the same reference when inputs did not change', () => {
    const state = { cases: withCases };
    expect(selectFilteredCases(state)).toBe(selectFilteredCases(state));
  });
});

describe('case workflow', () => {
  it('allows only defined transitions', () => {
    expect(getNextStatuses('in_review')).toEqual(['confirmed_fraud', 'false_positive']);
    expect(canTransition('new', 'confirmed_fraud')).toBe(false);
    expect(canTransition('confirmed_fraud', 'new')).toBe(false);
  });
});
