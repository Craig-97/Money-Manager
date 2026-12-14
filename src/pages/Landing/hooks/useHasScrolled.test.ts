import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';

// The flag lasts for the visit, so each test loads a fresh copy of the hook
const loadHook = async () => (await import('./useHasScrolled')).useHasScrolled;

describe('useHasScrolled', () => {
  beforeEach(() => {
    vi.resetModules();
    window.scrollY = 0;
  });

  it('stays false until the visitor scrolls, then stays true', async () => {
    const useHasScrolled = await loadHook();
    const { result } = renderHook(() => useHasScrolled());
    expect(result.current).toBe(false);

    act(() => {
      window.dispatchEvent(new WheelEvent('wheel'));
    });
    expect(result.current).toBe(true);
  });

  it('counts Tab, so keyboard users never focus a hidden section', async () => {
    const useHasScrolled = await loadHook();
    const { result } = renderHook(() => useHasScrolled());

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
    const useHasScrolled = await loadHook();
    const { result } = renderHook(() => useHasScrolled());

    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current).toBe(true);
  });
});
