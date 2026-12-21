import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useSmoothScroll } from './useSmoothScroll';

describe('useSmoothScroll', () => {
  it('leaves room for the sticky header, only while the landing page is open', () => {
    const root = document.documentElement;
    const { unmount } = renderHook(() => useSmoothScroll());

    expect(root).toHaveClass('motion-safe:scroll-smooth', 'scroll-pt-21', 'md:scroll-pt-24');

    unmount();
    expect(root).not.toHaveClass('motion-safe:scroll-smooth');
    expect(root).not.toHaveClass('scroll-pt-21');
    expect(root).not.toHaveClass('md:scroll-pt-24');
  });
});
