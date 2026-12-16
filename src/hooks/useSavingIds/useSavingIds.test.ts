import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useSavingIds } from './useSavingIds';

describe('useSavingIds', () => {
  it('shows each id saving until its own save ends', async () => {
    const { result } = renderHook(() => useSavingIds());
    let endFirst: () => void = () => undefined;
    let endSecond: () => void = () => undefined;
    let first = Promise.resolve();
    let second = Promise.resolve();

    act(() => {
      first = result.current.save('a', () => new Promise<void>(resolve => (endFirst = resolve)));
      second = result.current.save('b', () => new Promise<void>(resolve => (endSecond = resolve)));
    });
    expect(result.current.isSaving('a')).toBe(true);
    expect(result.current.isSaving('b')).toBe(true);

    await act(async () => {
      endFirst();
      await first;
    });
    expect(result.current.isSaving('a')).toBe(false);
    expect(result.current.isSaving('b')).toBe(true);

    await act(async () => {
      endSecond();
      await second;
    });
    expect(result.current.isSaving('b')).toBe(false);
  });

  it('stops showing it saving when the save fails, and passes the failure on', async () => {
    const { result } = renderHook(() => useSavingIds());

    await act(async () => {
      await expect(
        result.current.save('a', () => Promise.reject(new Error('Network down')))
      ).rejects.toThrow('Network down');
    });

    expect(result.current.isSaving('a')).toBe(false);
  });
});
