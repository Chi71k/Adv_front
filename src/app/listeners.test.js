// Integration test of the cross-feature scenario using Dependency Injection:
// a fake API is passed to setupStore instead of the real HTTP client.
import { describe, expect, it, vi } from 'vitest';
import { setupStore } from './store';
import { scanUrl } from '@/features/scanner';

function createFakeApi(riskScore) {
  const scan = {
    id: 's1',
    url: 'https://x.xyz',
    host: 'x.xyz',
    riskScore,
    label: 'fraudulent',
    features: [],
  };
  return {
    scanner: {
      scanUrl: vi.fn().mockResolvedValue(scan),
      fetchScans: vi.fn().mockResolvedValue([]),
    },
    cases: {
      createCase: vi.fn(async (data) => ({
        id: 'c1',
        ...data,
        createdAt: '2026-12-14T10:00:00.000Z',
      })),
    },
  };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('scan -> auto-case -> notification', () => {
  it('creates a case and a notification when score >= threshold', async () => {
    const api = createFakeApi(0.85);
    const store = setupStore({ api });

    await store.dispatch(scanUrl('https://x.xyz'));
    await flush(); // let the listener finish its async effect

    expect(api.cases.createCase).toHaveBeenCalledWith(expect.objectContaining({ scanId: 's1' }));
    const state = store.getState();
    expect(state.cases.ids).toEqual(['c1']);
    expect(state.notifications.items[0].title).toBe('New case auto-created');
  });

  it('does nothing when score is below the threshold', async () => {
    const api = createFakeApi(0.3);
    const store = setupStore({ api });

    await store.dispatch(scanUrl('https://x.xyz'));
    await flush();

    expect(api.cases.createCase).not.toHaveBeenCalled();
    expect(store.getState().notifications.items).toHaveLength(0);
  });
});
