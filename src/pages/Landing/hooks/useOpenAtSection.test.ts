import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useOpenAtSection } from './useOpenAtSection';

describe('useOpenAtSection', () => {
  const section = document.createElement('section');
  section.id = 'features';
  const scroll = vi.fn();
  section.scrollIntoView = scroll;

  beforeEach(() => document.body.append(section));

  afterEach(() => {
    section.remove();
    scroll.mockClear();
    window.history.replaceState(null, '', '/');
  });

  it('goes to the section in the address', () => {
    window.history.replaceState(null, '', '/#features');
    renderHook(() => useOpenAtSection());

    expect(scroll).toHaveBeenCalledExactlyOnceWith({ behavior: 'instant', block: 'start' });
  });

  it.each(['/', '/#nowhere'])('stays at the top for %s', address => {
    window.history.replaceState(null, '', address);
    renderHook(() => useOpenAtSection());

    expect(scroll).not.toHaveBeenCalled();
  });
});
