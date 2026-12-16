import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { toIsoDate } from '~/lib/dates';
import { useToday } from './useToday';

const setVisibility = (state: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state });
  document.dispatchEvent(new Event('visibilitychange'));
};

describe('useToday', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    vi.setSystemTime(new Date(2026, 11, 15, 23, 59, 0));
  });

  afterEach(() => {
    setVisibility('visible');
    vi.useRealTimers();
  });

  it('moves to the next day just after midnight', () => {
    const { result } = renderHook(() => useToday());
    expect(toIsoDate(result.current)).toBe('2026-12-15');

    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(toIsoDate(result.current)).toBe('2026-12-15');

    act(() => {
      vi.advanceTimersByTime(31_000);
    });
    expect(toIsoDate(result.current)).toBe('2026-12-16');
  });

  it('moves on when the tab becomes visible after timers were delayed', () => {
    const { result } = renderHook(() => useToday());
    setVisibility('hidden');

    // The clock moves on without the timer firing, as in a sleeping laptop
    vi.setSystemTime(new Date(2026, 11, 16, 8, 0, 0));
    expect(toIsoDate(result.current)).toBe('2026-12-15');

    act(() => setVisibility('visible'));
    expect(toIsoDate(result.current)).toBe('2026-12-16');
  });

  it('keeps the same object while the day is unchanged and shares it between hooks', () => {
    const first = renderHook(() => useToday());
    const second = renderHook(() => useToday());
    first.rerender();
    expect(second.result.current).toBe(first.result.current);
  });
});
