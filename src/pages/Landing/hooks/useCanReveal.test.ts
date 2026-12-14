import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

// The flag lasts for the visit, so each test loads a fresh copy of the hook
const loadHook = async () => (await import('./useCanReveal')).useCanReveal;

describe('useCanReveal', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    window.scrollY = 0;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens once the hero has settled, without a scroll', async () => {
    const useCanReveal = await loadHook();
    const { result } = renderHook(() => useCanReveal());
    expect(result.current).toBe(false);

    act(() => {
      vi.advanceTimersByTime(1399);
    });
    expect(result.current).toBe(false);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(true);
  });

  it('opens at once when the visitor scrolls before then', async () => {
    const useCanReveal = await loadHook();
    const { result } = renderHook(() => useCanReveal());

    act(() => {
      window.dispatchEvent(new WheelEvent('wheel'));
    });
    expect(result.current).toBe(true);
  });

  it('counts Tab, so keyboard users never focus a hidden section', async () => {
    const useCanReveal = await loadHook();
    const { result } = renderHook(() => useCanReveal());

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    });
    expect(result.current).toBe(false);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    });
    expect(result.current).toBe(true);
  });

  it('is true straight away when the page opens part way down', async () => {
    window.scrollY = 400;
    const useCanReveal = await loadHook();
    const { result } = renderHook(() => useCanReveal());

    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current).toBe(true);
  });
});
