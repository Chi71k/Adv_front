// Race conditions, checked with a fake API whose answers we release by hand in any order.
import { describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import reducer, { searchRecords, selectSearchList } from './searchSlice';
import { DEFAULT_FILTERS, parseFilters } from './filters';

const byText = (q) => ({ ...DEFAULT_FILTERS, q });
const answer = (id) => ({ items: [{ id }], total: 1, page: 1, pages: 1 });

function setup() {
  const pending = {}; // q -> { resolve, reject, signal }
  const search = vi.fn(
    ({ q }, signal) =>
      new Promise((resolve, reject) => {
        pending[q] = { resolve, reject, signal };
      }),
  );
  const store = configureStore({
    reducer: { search: reducer },
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument: { api: { search: { search } } } } }),
  });
  const list = () => selectSearchList(store.getState());
  return { store, search, pending, list };
}

describe('server-side search', () => {
  it('ignores a late answer of an old request', async () => {
    const { store, pending, list } = setup();
    const old = store.dispatch(searchRecords(byText('kas')));
    const latest = store.dispatch(searchRecords(byText('kaspi')));

    pending.kaspi.resolve(answer('new'));
    await latest;
    pending.kas.resolve(answer('old')); // the slow answer arrives last
    await old;

    expect(list().data.items).toEqual([{ id: 'new' }]);
    expect(list().status).toBe('succeeded');
  });

  it('cancels the HTTP request on abort and does not show an error', async () => {
    const { store, pending, list } = setup();
    const request = store.dispatch(searchRecords(byText('kas')));
    request.abort();
    await request;
    expect(pending.kas.signal.aborted).toBe(true);
    expect(list().error).toBeNull();
  });

  it('does not repeat a request whose results are already shown', async () => {
    const { store, search, pending } = setup();
    const first = store.dispatch(searchRecords(byText('kaspi')));
    pending.kaspi.resolve(answer('a'));
    await first;
    await store.dispatch(searchRecords(byText('kaspi')));
    expect(search).toHaveBeenCalledTimes(1);
  });

  it('stores the error, and the next attempt can succeed', async () => {
    const { store, pending, list } = setup();
    const first = store.dispatch(searchRecords(byText('kaspi')));
    pending.kaspi.reject({ message: 'Server error', status: 500 });
    await first;
    expect(list()).toMatchObject({ status: 'failed', error: 'Server error' });

    const second = store.dispatch(searchRecords(byText('kaspi')));
    pending.kaspi.resolve(answer('a'));
    await second;
    expect(list()).toMatchObject({ status: 'succeeded', error: null });
  });
});

describe('filters in the URL', () => {
  it('reads valid values and replaces wrong ones with defaults', () => {
    const parse = (text) => parseFilters(new URLSearchParams(text));
    expect(parse('q=kaspi&verdict=safe&page=3')).toEqual({
      q: 'kaspi',
      verdict: 'safe',
      category: 'all',
      page: 3,
    });
    expect(parse('verdict=hacked&page=-5')).toEqual(DEFAULT_FILTERS);
  });
});
