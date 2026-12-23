import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import { findPageHeading } from '~/test/queries';
import { renderApp } from '~/test/renderApp';

describe('landing', () => {
  it('opens register from the hero', async () => {
    const { user } = renderApp({ route: '/', session: null });

    await findPageHeading("Know what's left before payday.");
    // The header, hero and closing band each have one
    await user.click(screen.getAllByRole('link', { name: 'Create account' })[1]);

    expect(await findPageHeading('Create your account')).toBeInTheDocument();
  });

  it('links to the creator’s GitHub from the footer', async () => {
    renderApp({ route: '/', session: null });

    const footer = await screen.findByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: 'Craig on GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/Craig-97'
    );
    expect(within(footer).getByRole('link', { name: 'Get in touch' })).toHaveAttribute(
      'href',
      'https://github.com/Craig-97/Money-Manager/issues'
    );
  });

  it('updates the demo as payments are ticked off', async () => {
    const { user } = renderApp({ route: '/', session: null });

    expect(await screen.findByText('3 left')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: /Mortgage/ }));

    expect(screen.getByText('2 left')).toBeInTheDocument();
    expect(screen.getByText('Paid')).toBeInTheDocument();
  });

  it('lists Setup’s five steps in order', async () => {
    renderApp({ route: '/', session: null });

    const steps = await screen.findByRole('list', { name: 'Setup steps' });
    expect(
      within(steps)
        .getAllByRole('heading')
        .map(heading => heading.textContent)
    ).toEqual(['Pay', 'Your accounts', 'Regular payments', 'Coming up', 'Review']);
  });

  it('has no carousel controls in How it works', async () => {
    renderApp({ route: '/', session: null });

    await screen.findByRole('list', { name: 'Setup steps' });
    expect(screen.queryByRole('button', { name: /previous|next/i })).not.toBeInTheDocument();
  });

  it('gives screen readers the free to spend value as text', async () => {
    const { user } = renderApp({ route: '/', session: null });

    const readable = (value: string) =>
      screen.getAllByText(value).filter(element => element.classList.contains('sr-only'));

    await screen.findByText('3 left');
    expect(readable('£9,185.00')).toHaveLength(1);
    await user.click(screen.getByRole('checkbox', { name: /Mortgage/ }));
    expect(readable('£9,935.00')).toHaveLength(1);
  });

  it('keeps the header and footer links where they were', async () => {
    renderApp({ route: '/', session: null });

    await screen.findByRole('list', { name: 'Setup steps' });
    const hrefs = (name: string) =>
      screen.getAllByRole('link', { name }).map(link => link.getAttribute('href'));
    expect(hrefs('Sign in').every(href => href === '/sign-in')).toBe(true);
    expect(hrefs('Create account').every(href => href === '/register')).toBe(true);
    expect(hrefs('How it works')).toContain('#how');
    expect(hrefs('Features')).toContain('#features');
  });

  it('removes the smooth scrolling and scroll padding when you leave for sign in', async () => {
    const root = document.documentElement;
    const { user } = renderApp({ route: '/', session: null });

    const nav = await screen.findByRole('navigation', { name: 'Main' });
    // Added by an effect, which can run just after the page is on screen
    await waitFor(() =>
      expect(root).toHaveClass('motion-safe:scroll-smooth', 'scroll-pt-21', 'md:scroll-pt-24')
    );
    await user.click(within(nav).getByRole('link', { name: 'Sign in' }));

    await waitFor(() => expect(nav).not.toBeInTheDocument());
    expect(root).not.toHaveClass('motion-safe:scroll-smooth');
    expect(root).not.toHaveClass('scroll-pt-21');
    expect(root).not.toHaveClass('md:scroll-pt-24');
  });
});
