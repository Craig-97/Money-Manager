import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useStepSequence } from './useStepSequence';

describe('useStepSequence', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows nothing until the heading has revealed, even with steps in view', () => {
    const { result } = renderHook(() => useStepSequence({ count: 3, started: false }));

    act(() => {
      result.current.markSeen(0);
      result.current.markSeen(1);
    });
    act(() => vi.advanceTimersByTime(5000));

    expect(result.current.revealed).toBe(0);
  });

  it('waits for the heading to finish, then reveals seen steps one at a time', () => {
    const { result } = renderHook(() => useStepSequence({ count: 3, started: true }));

    act(() => {
      result.current.markSeen(0);
      result.current.markSeen(1);
    });
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.revealed).toBe(0);

    act(() => vi.advanceTimersByTime(100));
    expect(result.current.revealed).toBe(1);

    act(() => vi.advanceTimersByTime(320));
    expect(result.current.revealed).toBe(2);

    // The third hasn't scrolled into view yet
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.revealed).toBe(2);

    act(() => result.current.markSeen(2));
    act(() => vi.advanceTimersByTime(320));
    expect(result.current.revealed).toBe(3);
  });

  it('keeps each step to its time when later steps come into view while it waits', () => {
    const { result } = renderHook(() => useStepSequence({ count: 3, started: true }));

    act(() => result.current.markSeen(0));
    act(() => vi.advanceTimersByTime(600));
    act(() => result.current.markSeen(1));
    act(() => vi.advanceTimersByTime(300));
    act(() => result.current.markSeen(2));
    act(() => vi.advanceTimersByTime(200));

    // 1100ms after the heading started, whatever scrolled in meanwhile
    expect(result.current.revealed).toBe(1);
    act(() => vi.advanceTimersByTime(320));
    expect(result.current.revealed).toBe(2);
  });
});
