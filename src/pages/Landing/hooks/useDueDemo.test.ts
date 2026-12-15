import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useDueDemo } from './useDueDemo';

const paidNames = (payments: { name: string; paid: boolean }[]) =>
  payments.filter(payment => payment.paid).map(payment => payment.name);

describe('useDueDemo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('ticks Birthday off by itself once, then unticks it', () => {
    const { result } = renderHook(() => useDueDemo());
    expect(result.current.freeToSpend).toBe(9185);

    act(() => vi.advanceTimersByTime(3200));
    expect(paidNames(result.current.payments)).toEqual(['Birthday']);
    expect(result.current.freeToSpend).toBe(9260);

    act(() => vi.advanceTimersByTime(3000));
    expect(paidNames(result.current.payments)).toEqual([]);

    // It doesn't come round again
    act(() => vi.advanceTimersByTime(20_000));
    expect(paidNames(result.current.payments)).toEqual([]);
  });

  it('stops for good once the visitor ticks something, keeping their choice', () => {
    const { result } = renderHook(() => useDueDemo());

    act(() => vi.advanceTimersByTime(1000));
    act(() => result.current.toggle('mortgage'));
    act(() => vi.advanceTimersByTime(20_000));

    expect(paidNames(result.current.payments)).toEqual(['Mortgage']);
    expect(result.current.freeToSpend).toBe(9935);
  });

  it('leaves Birthday as the visitor set it when they touch it mid-demo', () => {
    const { result } = renderHook(() => useDueDemo());

    act(() => vi.advanceTimersByTime(3500));
    act(() => result.current.toggle('shopping'));
    act(() => vi.advanceTimersByTime(20_000));

    expect(paidNames(result.current.payments)).toEqual(['Shopping', 'Birthday']);
  });
});
