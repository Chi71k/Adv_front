import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedInput } from './useDebouncedInput';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('useDebouncedInput', () => {
  it('commits once after a pause, not on every key', () => {
    const onCommit = vi.fn();
    const { result } = renderHook(() => useDebouncedInput('', onCommit, 300));

    for (const text of ['k', 'ka', 'kas', 'kasp', 'kaspi']) {
      act(() => result.current[1](text));
      act(() => vi.advanceTimersByTime(100));
    }
    expect(result.current[0]).toBe('kaspi'); // the field reacts immediately
    expect(onCommit).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(300));
    expect(onCommit.mock.calls).toEqual([['kaspi']]);
  });

  it('follows the outside value (Back button)', () => {
    const onCommit = vi.fn();
    const { result, rerender } = renderHook(({ v }) => useDebouncedInput(v, onCommit), {
      initialProps: { v: 'kaspi' },
    });
    rerender({ v: 'halyk' });
    expect(result.current[0]).toBe('halyk');
    act(() => vi.advanceTimersByTime(1000));
    expect(onCommit).not.toHaveBeenCalled();
  });
});
