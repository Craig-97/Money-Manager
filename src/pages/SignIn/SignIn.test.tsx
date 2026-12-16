import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { useAuthStore } from '~/state/auth';
import { createFakeApi, DEFAULT_PASSWORD, DEFAULT_USER } from '~/test/fakeApi';
import { findPageHeading } from '~/test/queries';
import { renderApp } from '~/test/renderApp';

const signIn = async ({
  route,
  email,
  password,
  api = createFakeApi()
}: {
  route: string;
  email: string;
  password: string;
  api?: ReturnType<typeof createFakeApi>;
}) => {
  const utils = renderApp({ route, session: null, api });
  await utils.user.type(await screen.findByLabelText('Email address'), email);
  if (password) await utils.user.type(screen.getByLabelText('Password'), password);
  await utils.user.click(screen.getByRole('button', { name: 'Sign in' }));
  return utils;
};

describe('sign in', () => {
  it('signs in and opens the dashboard', async () => {
    const { api } = await signIn({
      route: '/sign-in',
      email: DEFAULT_USER.email,
      password: DEFAULT_PASSWORD
    });

    expect(await findPageHeading('Dashboard')).toBeInTheDocument();
    expect(useAuthStore.getState().session).toMatchObject({
      token: 'test-token',
      userId: DEFAULT_USER.id
    });
    // The login response already had the user, so it isn't fetched again
    expect(api.callsTo('CurrentUser')).toHaveLength(0);
  });

  it('goes straight to setup when it is not finished yet', async () => {
    const { api } = await signIn({
      route: '/sign-in',
      email: DEFAULT_USER.email,
      password: DEFAULT_PASSWORD,
      api: createFakeApi({ budget: null })
    });

    expect(await findPageHeading('When do you get paid?')).toBeInTheDocument();
    // The dashboard never opened to find there's no budget
    expect(api.callsTo('Budget')).toHaveLength(0);
  });

  it('returns to the page they were heading for after signing in', async () => {
    const { router } = await signIn({
      route: '/notes',
      email: DEFAULT_USER.email,
      password: DEFAULT_PASSWORD
    });

    expect(await findPageHeading('Notes')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/notes');
  });

  it('clears the password and offers to reset it when the details are wrong', async () => {
    await signIn({ route: '/sign-in', email: DEFAULT_USER.email, password: 'wrong-password' });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("That email and password don't match.");
    expect(within(alert).getByRole('link', { name: 'Reset your password' })).toHaveAttribute(
      'href',
      '/forgot-password'
    );
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(useAuthStore.getState().session).toBeNull();
  });

  it('gives an unknown email the same message as a wrong password', async () => {
    await signIn({ route: '/sign-in', email: 'new@example.com', password: DEFAULT_PASSWORD });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("That email and password don't match.");
    expect(
      within(alert).queryByRole('link', { name: 'Create an account' })
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(screen.getByLabelText('Email address')).not.toBeInvalid();
  });

  it('shows the wait under the password when there have been too many attempts', async () => {
    const api = createFakeApi();
    api.failNext('Login', {
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many attempts. Try again in 15 minutes.'
    });
    await signIn({ route: '/sign-in', email: DEFAULT_USER.email, password: DEFAULT_PASSWORD, api });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many attempts. Try again in 15 minutes.'
    );
  });

  it('checks the fields before calling the API', async () => {
    const { api } = await signIn({ route: '/sign-in', email: 'not-an-email', password: '' });

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
    expect(api.callsTo('Login')).toHaveLength(0);
  });

  it('links to forgot password', async () => {
    const { user } = renderApp({ route: '/sign-in', session: null });

    await user.click(await screen.findByRole('link', { name: 'Forgot password?' }));

    expect(await findPageHeading('Reset your password')).toBeInTheDocument();
  });
});
