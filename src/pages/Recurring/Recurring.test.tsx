import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, within } from '@testing-library/react';
import { fakeRecurring } from '~/test/builders';
import { apiDate } from '~/test/dates';
import { createFakeApi, FakeBudget, fakeRecord, freshBudget } from '~/test/fakeApi';
import { holdCalls } from '~/test/holdCalls';
import { editFromRow } from '~/test/paymentRow';
import { renderApp } from '~/test/renderApp';
import { resetViewport, setViewportWidth } from '~/test/viewport';

// Friday 2 October 2026; payday is the last working day, Friday 30 October. Only Date is faked.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-02T09:00:00'));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  resetViewport();
});

const budget = (): FakeBudget =>
  freshBudget({
    cycleStartedOn: apiDate('2026-09-30'),
    oneOffPayments: [],
    recurringPayments: [
      fakeRecurring({ id: 'netflix', name: 'Netflix' }),
      fakeRecurring({
        id: 'home',
        name: 'Home insurance',
        amount: 21,
        category: 'FINANCES',
        firstPaymentDate: apiDate('2025-02-20'),
        renewalDate: apiDate('2027-02-02'),
        renewalReminder: { off: false, days: 30 }
      }),
      fakeRecurring({
        id: 'car',
        name: 'Car insurance',
        amount: 612,
        category: 'FINANCES',
        frequency: 'ANNUALLY',
        firstPaymentDate: apiDate('2023-10-24'),
        renewalReminder: { off: false, days: 30 }
      }),
      // Its renewal went by on Monday and hasn't been moved on
      fakeRecurring({
        id: 'breakdown',
        name: 'Breakdown cover',
        amount: 7.5,
        category: 'TRANSPORT',
        firstPaymentDate: apiDate('2025-09-28'),
        renewalDate: apiDate('2026-09-28'),
        renewalReminder: { off: false, days: 30 }
      }),
      // Every Wednesday: 7, 14, 21 and 28 October fall before payday
      fakeRecurring({
        id: 'cleaner',
        name: 'Cleaner',
        amount: 50,
        category: 'BILLS',
        frequency: 'WEEKLY',
        firstPaymentDate: apiDate('2026-01-07')
      })
    ]
  });

// An ISA top-up paid into a Cash ISA
const withSavings = (): FakeBudget => {
  const data = budget();
  return {
    ...data,
    accounts: [
      {
        id: 'isa',
        name: 'Cash ISA',
        kind: 'SAVINGS',
        balance: 8650,
        counts: false,
        interest: { rate: 4.5, frequency: null, day: null, nextDate: null },
        purpose: null,
        balanceUpdatedAt: apiDate('2026-09-30')
      }
    ],
    recurringPayments: [
      ...data.recurringPayments,
      fakeRecurring({ id: 'top-up', name: 'ISA top-up', amount: 250, paysInto: 'isa' })
    ]
  };
};

// A top-up into a joint account that counts too, so the money stays in the bank balance
const withJoint = (): FakeBudget => {
  const data = budget();
  return {
    ...data,
    accounts: [
      {
        id: 'joint',
        name: 'Joint bills',
        kind: 'SPENDING',
        balance: 2105,
        counts: true,
        interest: null,
        purpose: null,
        balanceUpdatedAt: apiDate('2026-09-30')
      }
    ],
    recurringPayments: [
      ...data.recurringPayments,
      fakeRecurring({
        id: 'joint-top-up',
        name: 'Joint bills top-up',
        amount: 600,
        category: 'BILLS',
        firstPaymentDate: apiDate('2026-01-04'),
        paysInto: 'joint'
      })
    ]
  };
};

// A mortgage whose fixed rate ends on a given day
const mortgage = (rateEndsOn: string) =>
  fakeRecurring({
    id: 'mortgage',
    name: 'Mortgage',
    amount: 750,
    category: 'FINANCES',
    firstPaymentDate: apiDate('2025-10-26'),
    debt: {
      balance: 148200,
      startingBalance: 165000,
      apr: 4.29,
      balanceUpdatedAt: null,
      rateEndsOn: apiDate(rateEndsOn)
    }
  });

// Greensleeves stops after a last payment in March, the gym after one next week, and the mortgage's
// fixed rate ends on a given day
const withEnds = (rateEndsOn = '2027-03-01'): FakeBudget => {
  const data = budget();
  return {
    ...data,
    recurringPayments: [
      ...data.recurringPayments,
      fakeRecurring({
        id: 'sleeves',
        name: 'Greensleeves',
        category: 'FAMILY',
        lastPaymentDate: apiDate('2027-03-01')
      }),
      fakeRecurring({
        id: 'gym',
        name: 'Gym membership',
        category: 'PERSONAL_CARE',
        firstPaymentDate: apiDate('2025-10-09'),
        lastPaymentDate: apiDate('2026-10-09')
      }),
      mortgage(rateEndsOn)
    ]
  };
};

const renderRecurring = (data = budget()) => renderApp({ route: '/recurring', budget: data });

describe('recurring page', () => {
  it('sums up the recurring payments', async () => {
    renderRecurring();

    const summary = await screen.findByRole('region', { name: 'Key figures' });
    // £20 + £21 + £7.50 a month, and £50 a week at its monthly average
    expect(summary).toHaveTextContent('About £265.17 /mo');
    expect(summary).toHaveTextContent('5 payments · 11% of your pay');
    // Netflix today, the cleaner four times, home insurance, car insurance and breakdown cover
    expect(summary).toHaveTextContent('£860.505 payments by Fri 30 Oct');
    // October has the car insurance as well as the monthly and weekly payments
    expect(summary).toHaveTextContent('October 2026, with Car insurance');
    expect(summary).toHaveTextContent('£612.00 /yrNext: Car insurance, Sat 24 Oct');
  });

  it('lists renewals, with one that has gone by first', async () => {
    renderRecurring();

    const tile = await screen.findByRole('region', { name: 'Renewals' });
    const rows = within(tile)
      .getAllByRole('button', { name: /insurance|cover/ })
      .map(row => row.textContent);
    expect(rows).toEqual([
      expect.stringContaining('Breakdown coverRenewed Mon 28 Sep · £7.50 a monthNeeds renewing'),
      expect.stringContaining('Car insuranceSat 24 Oct · £612.00 a year22 days'),
      expect.stringContaining('Home insuranceTue 2 Feb 2027 · £21.00 a month18 weeks')
    ]);
  });

  it('shows the renewals in the table from the tile', async () => {
    const { user } = renderRecurring();

    await user.click(await screen.findByRole('button', { name: 'View all renewals' }));

    expect(screen.getByRole('radio', { name: /Renewals/ })).toBeChecked();
    const table = screen.getByRole('table', { name: 'Recurring payments' });
    expect(within(table).queryByRole('button', { name: 'Netflix' })).not.toBeInTheDocument();
    // Under its column heading without "Renews", and in full under the name for narrower screens
    expect(within(table).getAllByText('In 22 days')).not.toHaveLength(0);
    expect(within(table).getAllByText('Renews in 22 days')).not.toHaveLength(0);
    expect(within(table).getByText('3 payments · renewing')).toBeInTheDocument();
  });

  it('tags what ends in the table: a stop in amber, a rate end like a renewal', async () => {
    renderRecurring(withEnds());

    const table = await screen.findByRole('table', { name: 'Recurring payments' });
    expect(within(table).getByRole('columnheader', { name: 'Renews or ends' })).toBeInTheDocument();
    // In the column, and again under the name for narrower screens
    expect(within(table).getAllByText('Ends 1 Mar 2027')).toHaveLength(2);
    expect(within(table).getAllByText('Last one in 7 days')).toHaveLength(2);
    expect(within(table).getAllByText('Rate ends 1 Mar 2027')).toHaveLength(2);
    expect(within(table).getAllByText('Ends 1 Mar 2027')[0]).toHaveClass('text-warn');
    expect(within(table).getAllByText('Last one in 7 days')[0]).toHaveClass('text-warn');
    expect(within(table).getAllByText('Rate ends 1 Mar 2027')[0]).not.toHaveClass('text-warn');
  });

  it('shows a rate end coming up in the accent, and one gone by in red', async () => {
    const { unmount } = renderRecurring(withEnds('2026-11-20'));
    const table = await screen.findByRole('table', { name: 'Recurring payments' });
    expect(within(table).getAllByText('Rate ends in 49 days')[0]).toHaveClass('text-accent-text');
    unmount();

    renderRecurring(withEnds('2026-09-20'));
    const after = await screen.findByRole('table', { name: 'Recurring payments' });
    expect(within(after).getAllByText('Rate ended')[0]).toHaveClass('text-expense');
  });

  it('lists rate ends in the Renewals tab and tile, but not payments that stop', async () => {
    const { user } = renderRecurring(withEnds('2026-10-20'));

    const tile = await screen.findByRole('region', { name: 'Renewals' });
    expect(await within(tile).findByRole('button', { name: /Mortgage/ })).toHaveTextContent(
      'MortgageTue 20 Oct · £750.00 a monthRate ends in 18 days'
    );
    expect(within(tile).queryByRole('button', { name: /Greensleeves/ })).not.toBeInTheDocument();
    expect(within(tile).queryByRole('button', { name: /Gym/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: /Renewals/ }));

    const table = screen.getByRole('table', { name: 'Recurring payments' });
    const names = within(table)
      .getAllByRole('row')
      .slice(1)
      .map(row => within(row).getAllByRole('button')[0].textContent);
    // In the table's usual order, by next due date
    expect(names).toEqual(['Home insurance', 'Car insurance', 'Mortgage', 'Breakdown cover']);
  });

  it('shows where each payment stands before payday, leaving renewals to their own tab', async () => {
    const { user } = renderRecurring();

    await user.click(await screen.findByRole('radio', { name: /Before payday/ }));

    const table = screen.getByRole('table', { name: 'Recurring payments' });
    expect(within(table).getByRole('columnheader', { name: 'Status' })).toBeInTheDocument();
    expect(
      within(table).queryByRole('columnheader', { name: 'Renews or ends' })
    ).not.toBeInTheDocument();
    expect(within(table).queryByText('Renews in 22 days')).not.toBeInTheDocument();
    expect(within(table).getAllByText('1 of 5 paid')).not.toHaveLength(0);
  });

  it('finds payments by name or category', async () => {
    const { user } = renderRecurring();

    await user.type(await screen.findByRole('searchbox', { name: 'Search payments' }), 'insur');

    const table = screen.getByRole('table', { name: 'Recurring payments' });
    expect(within(table).getByRole('button', { name: 'Home insurance' })).toBeInTheDocument();
    expect(within(table).getByRole('button', { name: 'Car insurance' })).toBeInTheDocument();
    expect(within(table).queryByRole('button', { name: 'Netflix' })).not.toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', { name: 'Search payments' }), 'x');
    expect(within(table).getByText('No payments match')).toBeInTheDocument();
  });

  it('sorts by amount from the sort menu', async () => {
    const { user } = renderRecurring();

    await user.click(await screen.findByRole('button', { name: 'Sort: Date ↑' }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'Amount' }));

    // Each row's first button is its name
    const names = within(screen.getByRole('table', { name: 'Recurring payments' }))
      .getAllByRole('row')
      .slice(1)
      .map(row => within(row).getAllByRole('button')[0].textContent);
    expect(names).toEqual([
      'Car insurance',
      'Cleaner',
      'Home insurance',
      'Netflix',
      'Breakdown cover'
    ]);
    expect(screen.getByRole('button', { name: 'Sort: Amount ↓' })).toBeInTheDocument();
  });

  it('keeps the category list the same height on its last, shorter page', async () => {
    // Seven categories make two pages of six
    const data = budget();
    data.recurringPayments.push(
      fakeRecurring({ id: 'gym', name: 'Gym', amount: 34, category: 'ENTERTAINMENT' }),
      fakeRecurring({ id: 'club', name: 'Swim club', amount: 3, category: 'FAMILY' }),
      fakeRecurring({ id: 'oxfam', name: 'Oxfam', amount: 2, category: 'CHARITY' })
    );
    const { user } = renderRecurring(data);

    const tile = await screen.findByRole('region', { name: 'By category' });
    const height = () => within(tile).getByRole('list').style.minHeight;
    expect(within(tile).getByText('1–6 of 7')).toBeInTheDocument();
    expect(within(tile).getAllByRole('listitem')).toHaveLength(6);
    const full = height();
    expect(full).not.toBe('');

    await user.click(within(tile).getByRole('button', { name: 'Next categories' }));

    expect(within(tile).getByText('7–7 of 7')).toBeInTheDocument();
    expect(within(tile).getAllByRole('listitem')).toHaveLength(1);
    expect(height()).toBe(full);
  });

  it("lists a category's payments when it is picked, and all of them when it is picked again", async () => {
    const { user } = renderRecurring();
    await user.click(await screen.findByRole('radio', { name: /Before payday/ }));
    await user.type(screen.getByRole('searchbox', { name: 'Search payments' }), 'net');

    const tile = screen.getByRole('region', { name: 'By category' });
    const finances = within(tile).getByRole('button', { name: /^Finances/ });
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    await user.click(finances);
    expect(scroll.mock.contexts).toEqual([screen.getByRole('heading', { name: 'Payments' })]);

    expect(finances).toHaveAttribute('aria-pressed', 'true');
    // Nothing else narrows them
    expect(screen.getByRole('radio', { name: /^All/ })).toBeChecked();
    expect(screen.getByRole('searchbox', { name: 'Search payments' })).toHaveValue('');
    const table = screen.getByRole('table', { name: 'Recurring payments' });
    expect(within(table).getByRole('button', { name: 'Car insurance' })).toBeInTheDocument();
    expect(within(table).queryByRole('button', { name: 'Netflix' })).not.toBeInTheDocument();

    await user.click(finances);

    expect(finances).toHaveAttribute('aria-pressed', 'false');
    expect(within(table).getByRole('button', { name: 'Netflix' })).toBeInTheDocument();
  });

  it('lists what is due in the next seven days, opening a payment from it', async () => {
    const data = budget();
    data.recurringPayments.push(
      fakeRecurring({ id: 'six', name: 'Six days', firstPaymentDate: apiDate('2026-01-08') }),
      fakeRecurring({ id: 'seven', name: 'Seven days', firstPaymentDate: apiDate('2026-01-09') })
    );
    const { user } = renderRecurring(data);

    const week = await screen.findByRole('region', { name: 'Next 7 days' });
    expect(within(week).getByText(/3 payments/)).toHaveTextContent('3 payments · £90.00');
    expect(
      within(week)
        .getAllByRole('listitem')
        .map(item => item.textContent)
    ).toEqual([
      expect.stringContaining('NetflixFri 2 Oct · today£20.00'),
      expect.stringContaining('CleanerWed 7 Oct · in 5 days£50.00'),
      expect.stringContaining('Six daysThu 8 Oct · in 6 days£20.00')
    ]);

    await user.click(within(week).getByRole('button', { name: /Cleaner/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit recurring payment' });
    expect(within(dialog).getByRole('textbox', { name: /Name/ })).toHaveValue('Cleaner');
  });

  it('goes to everything before payday from the next seven days', async () => {
    const { user } = renderRecurring();

    await user.type(await screen.findByRole('searchbox', { name: 'Search payments' }), 'net');
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView');
    await user.click(screen.getByRole('button', { name: 'View all before payday' }));

    expect(scroll.mock.contexts).toEqual([screen.getByRole('heading', { name: 'Payments' })]);
    expect(screen.getByRole('radio', { name: /Before payday/ })).toBeChecked();
    expect(screen.getByRole('searchbox', { name: 'Search payments' })).toHaveValue('');
  });

  it('shows three of each on a phone, above the payments', async () => {
    setViewportWidth(390);
    const data = budget();
    for (const name of ['One', 'Two', 'Three']) {
      data.recurringPayments.push(
        fakeRecurring({ id: name, name, renewalDate: apiDate('2026-12-01') })
      );
    }
    renderRecurring(data);

    const week = await screen.findByRole('region', { name: 'Next 7 days' });
    expect(within(week).getAllByRole('listitem')).toHaveLength(3);
    expect(within(week).getByText(/5 payments/)).toHaveTextContent('5 payments · £130.00');
    const renewals = screen.getByRole('region', { name: 'Renewals' });
    expect(within(renewals).getAllByRole('listitem')).toHaveLength(3);
    expect(within(renewals).getByText('Soonest 3 of 6')).toBeInTheDocument();

    // One purple card holds all four figures
    const figures = screen.getByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('Biggest month ahead£920.50');
    expect(figures).toHaveTextContent('Quarterly and yearly£612.00 /yr');
  });

  it('still makes sense with nothing set', async () => {
    renderRecurring({ ...budget(), recurringPayments: [] });

    const figures = await screen.findByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('Monthly recurring£0.00 /mo0 payments');
    expect(figures).toHaveTextContent('Biggest month ahead£0.00Nothing set to go out');
    expect(figures).toHaveTextContent('Quarterly and yearly£0.00 /yrNone set');
    expect(screen.getByText('Nothing due this week.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /View all/ })).not.toBeInTheDocument();
  });

  it('switches the categories to a month, keeping yearly payments apart', async () => {
    const { user } = renderRecurring();

    const tile = await screen.findByRole('region', { name: 'By category' });
    // Finances is the loan and the car insurance, a year of each
    expect(tile).toHaveTextContent('£3,794.00 a year');
    expect(tile).toHaveTextContent('Finances£864.00');

    await user.click(within(tile).getByRole('radio', { name: 'Month' }));

    expect(within(tile).getByRole('group', { name: 'Monthly spend by category' })).toBeVisible();
    // The weekly cleaner counts at its average, and the car insurance shows apart as a yearly figure
    expect(tile).toHaveTextContent('≈ £265.17 a month · + £612.00/yr annual');
    expect(tile).toHaveTextContent('Bills£216.67');
    expect(tile).toHaveTextContent('Finances£21.00');
  });

  it('says which savings account a payment goes into, in place of its category', async () => {
    renderRecurring(withSavings());

    const row = (await screen.findByRole('button', { name: 'ISA top-up' })).closest('[role=row]')!;
    expect(row).toHaveTextContent('Into Cash ISA');
    expect(row).not.toHaveTextContent('Subscription');
  });

  it('leaves money moved between accounts that count out of the totals, as the dashboard does', async () => {
    const { user } = renderRecurring(withJoint());

    const summary = await screen.findByRole('region', { name: 'Key figures' });
    // The same as without the top-up, which is still counted as a payment
    expect(summary).toHaveTextContent('About £265.17 /mo');
    expect(summary).toHaveTextContent('6 payments · 11% of your pay');
    expect(summary).toHaveTextContent('£612.00 /yr');
    expect(summary).toHaveTextContent('£860.505 payments by Fri 30 Oct');
    // Nor is it spending by category: Bills is just the cleaner, £50 a week
    const categories = screen.getByRole('region', { name: 'By category' });
    expect(categories).toHaveTextContent('£2,600.00');
    expect(categories).not.toHaveTextContent('£9,800.00');

    const row = (await screen.findByRole('button', { name: 'Joint bills top-up' })).closest(
      '[role=row]'
    ) as HTMLElement;
    expect(row).toHaveTextContent('Into Joint bills');
    const amount = within(row).getByText('£600.00');
    expect(amount).toHaveClass('text-muted');
    await user.hover(amount);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      "Moves to Joint billsBoth accounts count, so it isn't in the totals"
    );
  });

  it('shows the same monthly figure as the dashboard', async () => {
    const api = createFakeApi({ budget: withJoint() });
    const { unmount } = renderApp({ route: '/recurring', api });
    const summary = await screen.findByRole('region', { name: 'Key figures' });
    expect(summary).toHaveTextContent('About £265.17 /mo');
    unmount();

    renderApp({ route: '/dashboard', api });
    const monthly = await screen.findByRole('region', { name: 'Monthly money' });
    expect(monthly).toHaveTextContent('About £265.17 /mo');
    expect(monthly).toHaveTextContent('6 recurring payments');
    // Its day on the cycle bar is grey, as it neither goes out nor comes in
    const day = screen.getAllByRole('button', { name: /Joint bills top-up/ })[0];
    expect(day.firstElementChild).toHaveClass('bg-muted');
    expect(screen.getByText('Not in totals')).toBeInTheDocument();
  });

  it('says a yearly payment gone by unpaid is overdue, in every place it shows', async () => {
    const data = budget();
    const car = data.recurringPayments.find(payment => payment.id === 'car')!;
    Object.assign(car, {
      firstPaymentDate: apiDate('2025-09-30'),
      nextDueDate: apiDate('2026-09-30')
    });
    renderRecurring(data);

    const figures = await screen.findByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('Overdue: Car insurance, Wed 30 Sep');
    const renewals = screen.getByRole('region', { name: 'Renewals' });
    expect(within(renewals).getByRole('button', { name: /Car insurance/ })).toHaveTextContent(
      'Overdue'
    );
    const table = screen.getByRole('table', { name: 'Recurring payments' });
    const row = within(table)
      .getByRole('button', { name: 'Car insurance' })
      .closest<HTMLElement>('[role=row]')!;
    expect(row).toHaveTextContent('Overdue');
    expect(row).not.toHaveTextContent(/today/i);
  });

  it('sets a renewal on a payment', async () => {
    const { user, api } = renderRecurring();

    await editFromRow(user, 'Netflix');
    const dialog = await screen.findByRole('dialog', { name: 'Edit recurring payment' });
    await user.click(within(dialog).getByRole('radio', { name: 'Renews' }));

    // A year from today, reminding a month before
    expect(within(dialog).getByRole('button', { name: /Renews on/ })).toHaveTextContent(
      'Sat 2 Oct 2027'
    );
    expect(within(dialog).getByRole('status')).toHaveTextContent('renews Sat 2 Oct 2027');
    const more = within(dialog).getByRole('button', { name: /More options/ });
    expect(more).toHaveTextContent('1 month before it renews');
    await user.click(more);
    await user.click(within(dialog).getByRole('combobox', { name: 'Remind me before it renews' }));
    await user.click(await screen.findByRole('option', { name: '2 weeks before' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Saved Netflix')).toBeInTheDocument();
    expect(api.callsTo('UpdateRecurringPayment')).toEqual([
      {
        id: 'netflix',
        input: expect.objectContaining({
          lastPaymentDate: null,
          renewalDate: '2027-10-02',
          renewalReminder: { off: false, days: 14 }
        })
      }
    ]);
  });

  it('asks about a renewal that has gone by, and moves it on a year', async () => {
    const { user, api } = renderRecurring();

    await editFromRow(user, 'Breakdown cover');
    const dialog = await screen.findByRole('dialog', { name: 'Edit recurring payment' });
    expect(
      within(dialog).getByText(
        'Renewed on Mon 28 Sep. Has the price or date changed for next year?'
      )
    ).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Set next renewal' }));
    expect(
      within(dialog).getByText('Check the amount above is your new price.')
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Saved Breakdown cover')).toBeInTheDocument();
    expect(api.callsTo('UpdateRecurringPayment')[0].input).toMatchObject({
      renewalDate: '2027-09-28',
      renewalReminder: { off: false, days: 30 }
    });
  });

  it('stops a payment that no longer renews after its last payment before the renewal', async () => {
    const { user, api } = renderRecurring();

    await editFromRow(user, 'Breakdown cover');
    const dialog = await screen.findByRole('dialog', { name: 'Edit recurring payment' });
    await user.click(within(dialog).getByRole('button', { name: 'No longer renews' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Saved Breakdown cover')).toBeInTheDocument();
    expect(api.callsTo('UpdateRecurringPayment')[0].input).toMatchObject({
      lastPaymentDate: '2026-09-28',
      renewalDate: null
    });
  });

  it('only offers keeping going or stopping for a yearly payment', async () => {
    const { user } = renderRecurring();

    await editFromRow(user, 'Car insurance');
    const dialog = await screen.findByRole('dialog', { name: 'Edit recurring payment' });

    expect(within(dialog).queryByRole('radio', { name: 'Renews' })).not.toBeInTheDocument();
    expect(
      within(dialog).getByText('Renews with each payment · next on Sat 24 Oct 2026')
    ).toBeInTheDocument();
    // Its own reminder, a month before
    expect(
      within(dialog).getByRole('combobox', { name: 'Remind me before it renews' })
    ).toHaveTextContent('1 month before');
    // Its payments follow the usual timing
    expect(
      within(dialog).getByRole('combobox', { name: 'Remind me before it’s due' })
    ).toHaveTextContent('Usual · 1 day before');
  });
});

// A bit of everything the totals treat differently: money in, a move, a kept-out account, a debt's
// last payment, and quarterly and yearly payments
const withEverything = (): FakeBudget => {
  const data = withJoint();
  return {
    ...data,
    monthlyIncome: 2500,
    accounts: [
      ...data.accounts!,
      {
        id: 'away',
        name: 'Holiday pot',
        kind: 'SPENDING',
        balance: 90,
        counts: false,
        interest: null,
        purpose: null,
        balanceUpdatedAt: apiDate('2026-09-30')
      }
    ],
    recurringPayments: [
      ...data.recurringPayments,
      fakeRecurring({
        id: 'lodger',
        name: 'Lodger',
        amount: 450.55,
        type: 'INCOME',
        category: 'INCOME',
        firstPaymentDate: apiDate('2026-01-05')
      }),
      fakeRecurring({
        id: 'away-club',
        name: 'Away club',
        amount: 33,
        account: 'away',
        firstPaymentDate: apiDate('2026-01-06')
      }),
      fakeRecurring({
        id: 'away-cover',
        name: 'Away cover',
        amount: 99,
        account: 'away',
        frequency: 'ANNUALLY',
        firstPaymentDate: apiDate('2025-10-04')
      }),
      fakeRecurring({
        id: 'card',
        name: 'Credit card',
        amount: 150,
        category: 'FINANCES',
        firstPaymentDate: apiDate('2026-01-07'),
        debt: { balance: 40, startingBalance: 500, apr: 0, balanceUpdatedAt: null }
      }),
      fakeRecurring({
        id: 'boiler',
        name: 'Boiler cover',
        amount: 84,
        category: 'BILLS',
        frequency: 'QUARTERLY',
        firstPaymentDate: apiDate('2026-08-18')
      })
    ]
  };
};

describe('recurring key figures', () => {
  const cardTitles = ['Monthly recurring', 'Still to pay before payday', 'Biggest month ahead'];

  it('opens with four cards, the monthly total first', async () => {
    renderRecurring();

    const figures = await screen.findByRole('region', { name: 'Key figures' });
    expect(
      within(figures)
        .getAllByRole('heading', { level: 2 })
        .map(heading => heading.textContent)
    ).toEqual([...cardTitles, 'Quarterly and yearly']);
    expect(figures.children).toHaveLength(4);
    expect(figures.children[0]).toHaveClass('bg-hero-bg');
  });

  it('puts all four in one card on a phone', async () => {
    setViewportWidth(375);
    renderRecurring();

    const figures = await screen.findByRole('region', { name: 'Key figures' });
    expect(figures).toHaveClass('bg-hero-bg');
    expect(within(figures).getByRole('heading')).toHaveTextContent('Monthly recurring');
    expect(
      within(figures)
        .getAllByRole('term')
        .map(term => term.textContent)
    ).toEqual(['Still to pay before payday', 'Biggest month ahead', 'Quarterly and yearly']);
  });

  it('gives the same totals as the table under it and the dashboard', async () => {
    const api = createFakeApi({ budget: withEverything() });
    const { user, unmount } = renderApp({ route: '/recurring', api });

    const figures = await screen.findByRole('region', { name: 'Key figures' });
    // £265.17 and the card's £150, less the lodger's £450.55; the club pays from its own pot
    expect(figures).toHaveTextContent('About +£35.38 /mo');
    // £612 and four times £84, without the away cover
    expect(figures).toHaveTextContent('£948.00 /yrNext: Car insurance, Sat 24 Oct');
    // £860.50 and the £40 left on the card, less the lodger
    expect(figures).toHaveTextContent('Still to pay before payday£449.95');

    const table = screen.getByRole('article', { name: 'Payments' });
    expect(table).toHaveTextContent('+£35.38');
    expect(table).toHaveTextContent('£948.00 /yr');
    await user.click(screen.getByRole('radio', { name: /Before payday/ }));
    expect(table).toHaveTextContent('£449.95');
    unmount();

    renderApp({ route: '/dashboard', api });
    const monthly = await screen.findByRole('region', { name: 'Monthly money' });
    expect(monthly).toHaveTextContent('+£35.38');
    expect(screen.getByRole('main')).toHaveTextContent('£449.95');
  });

  it('keeps a yearly payment due on payday for the next cycle, and names it in its month', async () => {
    const data = budget();
    data.recurringPayments = [
      fakeRecurring({
        id: 'tax',
        name: 'Car tax',
        amount: 195,
        frequency: 'ANNUALLY',
        firstPaymentDate: apiDate('2025-10-30')
      }),
      // Its next date is after its last one, so it has ended
      fakeRecurring({
        id: 'old',
        name: 'Old cover',
        amount: 5000,
        frequency: 'ANNUALLY',
        firstPaymentDate: apiDate('2025-11-10'),
        lastPaymentDate: apiDate('2026-06-01')
      })
    ];
    renderRecurring(data);

    const figures = await screen.findByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('Monthly recurring£0.00 /mo1 payment');
    expect(figures).toHaveTextContent('Still to pay before payday£0.000 payments');
    expect(figures).toHaveTextContent('Biggest month ahead£195.00October 2026, with Car tax');
    expect(figures).toHaveTextContent('£195.00 /yrNext: Car tax, Fri 30 Oct');
    // Nothing is due before payday, so there's nothing to go to
    expect(screen.getByText('Nothing due this week.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'View all before payday' })).toBeNull();
    expect(screen.getByRole('button', { name: 'View all renewals' })).toBeInTheDocument();
  });

  it('works with no payday saved, and over £100,000', async () => {
    const data = budget();
    data.payday = null;
    data.recurringPayments[0].amount = 123456.78;
    renderRecurring(data);

    const figures = await screen.findByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('About £123,701.95 /mo');
    expect(figures).toHaveTextContent('£124,297.28');
  });
});

describe('recurring coming up', () => {
  it('opens a renewal, and goes to each tab, with the keyboard', async () => {
    const { user } = renderRecurring();

    const renewals = await screen.findByRole('region', { name: 'Renewals' });
    within(renewals)
      .getByRole('button', { name: /Home insurance/ })
      .focus();
    await user.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Edit recurring payment' });
    expect(within(dialog).getByRole('textbox', { name: /Name/ })).toHaveValue('Home insurance');
    await user.keyboard('{Escape}');

    screen.getByRole('button', { name: 'View all before payday' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('radio', { name: /Before payday/ })).toBeChecked();
    screen.getByRole('button', { name: 'View all renewals' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('radio', { name: /Renewals/ })).toBeChecked();
  });

  it('lists a kept-out account and a move without counting them', async () => {
    renderRecurring(withEverything());

    const week = await screen.findByRole('region', { name: 'Next 7 days' });
    const rows = within(week)
      .getAllByRole('listitem')
      .map(row => row.textContent);
    expect(rows).toHaveLength(5);
    expect(rows[1]).toMatch(/Joint bills top-up.*Not in totals/);
    // Netflix £20, the cleaner £50 and the card's last £40, less the lodger's £450.55
    expect(week).toHaveTextContent('7 payments · +£340.55');
  });

  it("lists and clears a category's payments on a phone, with the keyboard", async () => {
    setViewportWidth(375);
    const { user } = renderRecurring();

    const tile = await screen.findByRole('region', { name: 'By category' });
    const finances = within(tile).getByRole('button', { name: /^Finances/ });
    finances.focus();
    await user.keyboard(' ');
    expect(finances).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: 'Netflix' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Home insurance' })).toBeInTheDocument();
    await user.keyboard(' ');
    expect(finances).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Netflix' })).toBeInTheDocument();
  });
});

describe('recurring page states', () => {
  it('works with one debt and nothing else on a phone, its Debts card under Coming up', async () => {
    setViewportWidth(375);
    renderRecurring({ ...budget(), recurringPayments: [mortgage('2026-11-20')] });

    const renewals = await screen.findByRole('region', { name: 'Renewals' });
    expect(within(renewals).getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Nothing due this week.')).toBeInTheDocument();
    const order = [
      screen.getByRole('region', { name: 'Key figures' }),
      screen.getByRole('region', { name: 'Coming up' }),
      within(screen.getByRole('region', { name: 'Recurring' })).getByRole('link', {
        name: /debt/i
      }),
      screen.getByRole('region', { name: 'By category' })
    ];
    order.slice(1).forEach((element, index) => {
      expect(order[index].compareDocumentPosition(element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });
  });

  it('makes sense on a phone with no payments', async () => {
    setViewportWidth(375);
    renderRecurring({ ...withSavings(), recurringPayments: [] });

    const figures = await screen.findByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('Monthly recurring£0.000 payments');
    expect(figures).toHaveTextContent('Biggest month ahead£0.00');
    expect(screen.getByText('Nothing due this week.')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'By category' })).not.toBeInTheDocument();
  });

  it('shows its shape while loading, and can try again after an error', async () => {
    const { api, release } = holdCalls(createFakeApi({ budget: budget() }), 'Budget');
    api.failNext('Budget', { code: 'INTERNAL_SERVER_ERROR' });
    const { user } = renderApp({ route: '/recurring', api });

    expect(await screen.findByText('Loading your budget')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Recurring' })).toHaveAttribute('aria-busy', 'true');
    release();
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    release();
    expect(await screen.findByRole('region', { name: 'Key figures' })).toHaveTextContent(
      '5 payments'
    );
  });
});

// Netflix's pays this year: up from £18 in August, and July skipped
const withHistory = (): FakeBudget => {
  const data = budget();
  const paid = (iso: string, amount: number) =>
    fakeRecord('PAID', {
      dates: [apiDate(iso)],
      balanceChange: -amount,
      account: 'account-current'
    });
  return {
    ...data,
    recurringPayments: data.recurringPayments.map(payment =>
      payment.id === 'netflix'
        ? {
            ...payment,
            history: [
              paid('2026-09-02', 20),
              paid('2026-08-02', 20),
              fakeRecord('SKIPPED', { dates: [apiDate('2026-07-02')] }),
              paid('2026-06-02', 18)
            ]
          }
        : payment
    )
  };
};

describe('recurring table paging', () => {
  // 34 monthly payments, Bill 01 to Bill 34, due across the month
  const many = (): FakeBudget =>
    freshBudget({
      cycleStartedOn: apiDate('2026-09-30'),
      oneOffPayments: [],
      recurringPayments: Array.from({ length: 34 }, (_, i) =>
        fakeRecurring({
          id: `bill-${i}`,
          name: `Bill ${String(i + 1).padStart(2, '0')}`,
          amount: 10,
          category: 'BILLS',
          firstPaymentDate: apiDate(`2025-10-${String((i % 28) + 1).padStart(2, '0')}`)
        })
      )
    });
  const rowCount = () =>
    within(screen.getByRole('table', { name: 'Recurring payments' })).getAllByRole('row').length -
    1;

  it('shows a page at a time, counting every payment in the footer', async () => {
    const { user } = renderRecurring(many());

    expect(await screen.findByText('1–10 of 34 recurring')).toBeInTheDocument();
    expect(rowCount()).toBe(10);
    expect(screen.getByRole('button', { name: 'Previous payments' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next payments' }));
    expect(screen.getByText('11–20 of 34 recurring')).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Rows per page, 10' }));
    await user.click(await screen.findByRole('option', { name: '50' }));
    expect(screen.getByText('1–34 of 34 recurring')).toBeInTheDocument();
    expect(rowCount()).toBe(34);
  });

  it('ticks the page first, then every payment, then back to the page', async () => {
    const { user } = renderRecurring(many());

    await user.click(
      await screen.findByRole('checkbox', { name: 'Select all payments on this page' })
    );
    expect(screen.getByText('10 selected')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Select all 34 payments' }));
    expect(screen.getByText('All 34 selected')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Select this page only' }));
    expect(screen.getByText('10 selected')).toBeInTheDocument();
  });

  it('keeps ticks on other pages and says so, and acts on them all', async () => {
    const { user, api } = renderRecurring(many());

    await user.click(
      await screen.findByRole('checkbox', { name: 'Select all payments on this page' })
    );
    await user.click(screen.getByRole('button', { name: 'Next payments' }));
    expect(screen.getByText('10 selected')).toHaveTextContent('10 selected · 10 on other pages');
    const box = screen.getByRole<HTMLInputElement>('checkbox', {
      name: 'Select all payments on this page'
    });
    expect(box.indeterminate).toBe(true);

    await user.click(box);
    expect(screen.getByText(/^20 selected/)).toHaveTextContent('20 selected · 10 on other pages');

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await vi.waitFor(() => expect(api.callsTo('BatchDeleteRecurringPayments')).toHaveLength(1));
    expect(api.callsTo('BatchDeleteRecurringPayments')[0].ids).toHaveLength(20);
  });

  it('starts again from page 1: clearing ticks for a search, keeping them for a sort', async () => {
    const { user } = renderRecurring(many());

    await user.click(await screen.findByRole('button', { name: 'Next payments' }));
    await user.click(screen.getByRole('checkbox', { name: 'Select all payments on this page' }));
    await user.click(screen.getByRole('button', { name: /^Sort:/ }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'Name' }));
    expect(screen.getByText('1–10 of 34 recurring')).toBeInTheDocument();
    expect(screen.getByText(/^10 selected/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next payments' }));
    await user.type(screen.getByRole('searchbox', { name: 'Search payments' }), 'Bill');
    expect(screen.getByText('1–10 of 34 recurring')).toBeInTheDocument();
    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
  });

  it('moves back a page when the last page is emptied', async () => {
    const data = many();
    data.recurringPayments = data.recurringPayments.slice(0, 11);
    const { user } = renderRecurring(data);

    await user.click(await screen.findByRole('button', { name: 'Next payments' }));
    expect(screen.getByText('11–11 of 11 recurring')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Select all payments on this page' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('10 payments · recurring')).toBeInTheDocument();
    expect(rowCount()).toBe(10);
  });

  it('shows no pager with ten payments or fewer', async () => {
    const data = many();
    data.recurringPayments = data.recurringPayments.slice(0, 10);
    renderRecurring(data);

    expect(await screen.findByText('10 payments · recurring')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next payments' })).not.toBeInTheDocument();
  });
});

describe("a payment's history", () => {
  it("opens from the row's menu: a year of pays and skips, where the price went up and the total", async () => {
    const { user } = renderRecurring(withHistory());

    await user.click(await screen.findByRole('button', { name: 'More actions for Netflix' }));
    await user.click(screen.getByRole('menuitem', { name: 'See payments' }));

    const dialog = await screen.findByRole('dialog', { name: 'Netflix payments' });
    const table = await within(dialog).findByRole('table', { name: 'Payments in 2026' });
    expect(dialog).toHaveTextContent('£20.00 a month · £58.00 paid in 2026 · 1 skipped');
    expect(within(table).getByText('Up from £18.00')).toBeInTheDocument();
    expect(within(table).getByText('Skipped')).toBeInTheDocument();
    // Due today, then the four records
    expect(within(table).getAllByRole('row')).toHaveLength(1 + 1 + 4);
    // One account to spend from, so nothing to say which; opened from the menu, so no way back
    expect(within(table).queryByRole('columnheader', { name: 'From' })).not.toBeInTheDocument();
    expect(
      within(dialog).queryByRole('button', { name: 'Back to Netflix' })
    ).not.toBeInTheDocument();
  });
});

describe('recurring page on mobile', () => {
  beforeEach(() => setViewportWidth(390));

  it('adds a recurring payment straight from the nav', async () => {
    const { user } = renderRecurring();

    // The sidebar is in the page too, hidden by CSS on mobile
    const nav = (await screen.findAllByRole('navigation', { name: 'Main' })).find(element =>
      within(element).queryByRole('button', { name: 'Add recurring payment' })
    )!;
    expect(within(nav).getByRole('link', { name: 'Recurring' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(within(nav).queryByRole('link', { name: 'Profile' })).not.toBeInTheDocument();
    await user.click(within(nav).getByRole('button', { name: 'Add recurring payment' }));

    expect(
      await screen.findByRole('dialog', { name: 'Add recurring payment' })
    ).toBeInTheDocument();
  });

  it('says what ends under the name: a stop, a last one and a rate end', async () => {
    renderRecurring(withEnds());

    const row = async (name: string) => (await screen.findByRole('button', { name })).textContent;
    expect(await row('Greensleeves')).toContain('Monthly · Ends 1 Mar 2027');
    expect(await row('Gym membership')).toContain('Monthly · Last one in 7 days');
    expect(await row('Mortgage')).toContain('Rate ends 1 Mar 2027');
  });

  it('says how often each payment goes, then its renewal or, before payday, where it stands', async () => {
    const { user } = renderRecurring();

    const row = async (name: string) => (await screen.findByRole('button', { name })).textContent;
    expect(await row('Home insurance')).toContain('Monthly · Renews 2 Feb 2027');
    expect(await row('Car insurance')).toContain('Annually · Renews in 22 days');
    expect(await row('Breakdown cover')).toContain('Monthly · Needs renewing');
    // No renewal: its category instead
    expect(await row('Netflix')).toContain('Monthly · Subscriptions');

    await user.click(screen.getByRole('radio', { name: /Before payday/ }));

    expect(await row('Netflix')).toContain('Monthly · Unpaid');
    // Its 30 September date was before it was added, so it counts as paid, as on the dashboard
    expect(await row('Cleaner')).toContain('Weekly · 1 of 5 paid');
  });

  it("opens a payment's history from its sheet, with a way back to it", async () => {
    const { user } = renderRecurring(withHistory());

    await user.click(await screen.findByRole('button', { name: 'Netflix' }));
    const sheet = await screen.findByRole('dialog', { name: 'Netflix' });
    await user.click(within(sheet).getByRole('button', { name: 'See payments' }));

    const payments = await screen.findByRole('dialog', { name: 'Netflix payments' });
    expect(await within(payments).findByText('Due today')).toBeInTheDocument();
    expect(within(payments).getByText('Up from £18.00')).toBeInTheDocument();
    expect(within(payments).queryByRole('table')).not.toBeInTheDocument();

    await user.click(within(payments).getByRole('button', { name: 'Back to Netflix' }));
    expect(await screen.findByRole('dialog', { name: 'Netflix' })).toBeInTheDocument();
  });

  it('says which savings account a payment goes into', async () => {
    renderRecurring(withSavings());

    expect(await screen.findByRole('button', { name: 'ISA top-up' })).toHaveTextContent(
      'Monthly · Into Cash ISA'
    );
  });

  it('says money moved between accounts that count is not in the totals', async () => {
    const { user } = renderRecurring(withJoint());

    const row = await screen.findByRole('button', { name: 'Joint bills top-up' });
    expect(row).toHaveTextContent('Monthly · Into Joint bills · Not in totals');
    expect(within(row).getByText('£600.00')).toHaveClass('text-muted');
    expect(within(row).getByText('J')).toHaveClass('text-muted');

    // Its quick sheet reads the same payment, so it's grey there too
    await user.click(row);
    const sheet = await screen.findByRole('dialog', { name: 'Joint bills top-up' });
    expect(within(sheet).getByText('J')).toHaveClass('text-muted');
    expect(sheet).toHaveTextContent('Monthly · Into Joint bills · Not in totals');
  });

  it('steps the sort through date, amount and name', async () => {
    const { user } = renderRecurring();

    const sort = await screen.findByRole('button', { name: 'Sort by date, earliest first' });
    await user.click(sort);
    await user.click(sort);
    expect(sort).toHaveAccessibleName('Sort by amount, highest first');
    expect(sort).toHaveTextContent('Amount ↓');
  });
});

describe('deleting a payment with a note about it', () => {
  it('leaves the note with the next date, and it can still be changed', async () => {
    const { user, api, router } = renderApp({
      route: '/recurring',
      budget: {
        ...budget(),
        notes: [
          {
            id: 'quotes',
            body: 'Shop around',
            color: 'BLUE',
            createdAt: apiDate('2026-09-01'),
            updatedAt: apiDate('2026-09-01'),
            repeat: 'WITH_PAYMENT',
            remind: [7],
            payment: 'car'
          }
        ]
      }
    });

    await user.click(await screen.findByRole('checkbox', { name: 'Select Car insurance' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText(/^Deleted Car insurance/)).toBeInTheDocument();

    // Straight to its note, with no reload
    await act(() => router.navigate('/notes'));
    await user.click(await screen.findByRole('button', { name: 'Edit note: Shop around' }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit note' });
    await user.type(within(dialog).getByLabelText('Note'), ' for cover');
    await user.click(within(dialog).getByRole('button', { name: 'Save note' }));

    expect(await screen.findByText('Shop around for cover')).toBeInTheDocument();
    expect(api.callsTo('UpdateNote')).toEqual([
      {
        id: 'quotes',
        input: expect.objectContaining({
          body: 'Shop around for cover',
          date: '2026-10-24',
          remind: [7],
          repeat: 'NONE',
          payment: null
        })
      }
    ]);
  });
});
