import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, within } from '@testing-library/react';
import { findPageHeading } from '~/test/queries';
import { renderApp } from '~/test/renderApp';

describe('useWindowTopOnNavigate', () => {
  const scrollTo = vi.fn();

  beforeEach(() => {
    scrollTo.mockClear();
    vi.spyOn(window, 'scrollTo').mockImplementation(scrollTo);
  });

  it.each([
    ['Sign in', 'Welcome back'],
    ['Create account', 'Create your account']
  ])('opens %s at the top from the landing header', async (link, heading) => {
    const { user } = renderApp({ route: '/', session: null });

    const nav = await screen.findByRole('navigation', { name: 'Main' });
    expect(scrollTo).not.toHaveBeenCalled();
    await user.click(within(nav).getByRole('link', { name: link }));

    await findPageHeading(heading);
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: 'instant' });
  });

  it('leaves the position to the browser on going back', async () => {
    const { user, router } = renderApp({ route: '/', session: null });
    const nav = await screen.findByRole('navigation', { name: 'Main' });
    await user.click(within(nav).getByRole('link', { name: 'Sign in' }));
    await findPageHeading('Welcome back');
    scrollTo.mockClear();

    await act(() => router.navigate(-1));

    await findPageHeading("Know what's left before payday.");
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
