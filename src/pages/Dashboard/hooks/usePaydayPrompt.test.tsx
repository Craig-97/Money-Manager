import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor, within } from '@testing-library/react';
import * as dates from '~/lib/dates';
import { apiDate } from '~/test/dates';
import { createFakeApi, DEFAULT_USER, freshBudget } from '~/test/fakeApi';
import { renderApp } from '~/test/renderApp';

vi.mock('~/lib/dates', async importOriginal => ({
  ...(await importOriginal<typeof dates>()),
  loadBankHolidays: vi.fn()
}));

// St Andrew's Day, a Monday, is a bank holiday in Scotland, so November's last working day there
// is Friday 27th, and Monday 30th everywhere else
const SCOTLAND = new Set(['2026-11-30']);

const setToday = (iso: string) => vi.setSystemTime(new Date(`${iso}T09:00:00`));

// Holds the bank holidays back, as a page load does, until they're given
const holdBankHolidays = () => {
  const { promise, resolve } = Promise.withResolvers<Set<string>>();
  vi.mocked(dates.loadBankHolidays).mockReturnValue(promise);
  return (holidays: Set<string>) =>
    act(async () => {
      resolve(holidays);
      await promise;
    });
};

// Paid on the last working day, with the cycle started on Friday 27 November
const startedBudget = () => ({ ...freshBudget(), cycleStartedOn: apiDate('2026-11-27') });

const renderStarted = () => renderApp({ route: '/dashboard', budget: startedBudget() });

describe('payday prompt and bank holidays', () => {
  // Only Date is faked, so timers and user events run as normal
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    setToday('2026-12-22');
  });
  afterEach(() => vi.useRealTimers());

  it("isn't shown for a cycle already started on the working day before a bank holiday", async () => {
    const giveBankHolidays = holdBankHolidays();
    renderStarted();

    await screen.findByRole('group', { name: 'How free to spend is worked out' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await giveBankHolidays(SCOTLAND);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is shown once they load when the cycle does need starting, and stays for the summary', async () => {
    const giveBankHolidays = holdBankHolidays();
    const { user } = renderStarted();

    await screen.findByRole('group', { name: 'How free to spend is worked out' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // As when they can't be loaded, too: the prompt still comes up
    await giveBankHolidays(new Set());

    const dialog = await screen.findByRole('dialog', { name: 'Start your new pay cycle' });
    expect(dialog).toHaveTextContent('Payday was Monday 30 November · 22 days ago');

    await user.click(within(dialog).getByRole('button', { name: 'Start new cycle' }));

    // The same dialog, not closed and opened again, now that the cycle isn't due
    expect(await within(dialog).findByText('New cycle started')).toBeInTheDocument();
    expect(dialog).toHaveAttribute('data-state', 'open');

    await user.click(within(dialog).getByRole('button', { name: 'Back to dashboard' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has the tour’s welcome wait for them too, so it can’t come up just before the prompt', async () => {
    const giveBankHolidays = holdBankHolidays();
    const api = createFakeApi({
      budget: startedBudget(),
      user: { ...DEFAULT_USER, tourSeen: false }
    });
    renderApp({ route: '/dashboard', api, cacheUser: false });

    await screen.findByRole('group', { name: 'How free to spend is worked out' });
    await waitFor(() => expect(api.callsTo('CurrentUser')).toHaveLength(1));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await giveBankHolidays(SCOTLAND);

    expect(await screen.findByRole('dialog', { name: 'You’re all set up' })).toBeInTheDocument();
  });

  it('comes up on payday in an app left open overnight', async () => {
    vi.mocked(dates.loadBankHolidays).mockResolvedValue(SCOTLAND);
    setToday('2026-12-30');
    renderStarted();

    await screen.findByRole('group', { name: 'How free to spend is worked out' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    setToday('2026-12-31');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(await screen.findByRole('dialog', { name: 'It’s payday' })).toBeInTheDocument();
  });
});
