import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { findPageHeading } from '~/test/queries';
import { renderApp } from '~/test/renderApp';

describe('privacy', () => {
  it('opens from the landing page footer', async () => {
    const { user } = renderApp({ route: '/', session: null });

    await user.click(await screen.findByRole('link', { name: 'Privacy' }));

    expect(await findPageHeading('Privacy')).toBeInTheDocument();
  });

  it('can be read when signed in', async () => {
    const { router } = renderApp({ route: '/privacy' });

    expect(await findPageHeading('Privacy')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/privacy');
  });
});
