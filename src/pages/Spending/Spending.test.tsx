import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import { chooseCategory } from '~/test/chooseCategory';
import { apiDateFromToday as fromToday } from '~/test/dates';
import { createFakeApi, FakeBudget, FakePaidPayment, freshBudget } from '~/test/fakeApi';
import { holdCalls } from '~/test/holdCalls';
import { renderApp } from '~/test/renderApp';
import { setViewportWidth } from '~/test/viewport';

let id = 0;
const paid = (
  daysFromToday: number,
  fields: Partial<FakePaidPayment> & Pick<FakePaidPayment, 'name' | 'amount'>
): FakePaidPayment => ({
  id: `paid-${++id}`,
  kind: 'PAID',
  recurringPaymentId: null,
  category: 'GROCERIES',
  type: 'EXPENSE',
  date: fromToday(daysFromToday),
  estimated: false,
  frequency: null,
  iconUrl: null,
  account: null,
  paysInto: null,
  ...fields
});
const rent = (daysFromToday: number) =>
  paid(daysFromToday, {
    name: 'Rent',
    amount: 600,
    category: 'BILLS',
    recurringPaymentId: 'rent',
    frequency: 'MONTHLY'
  });

/* Ten days into a cycle, with a whole one before it and history starting in the one before that */
const withHistory = (overrides: Partial<FakeBudget> = {}) =>
  freshBudget({
    cycleStartedOn: fromToday(-10),
    oneOffPayments: [],
    accounts: [
      {
        id: 'isa',
        name: 'Cash ISA',
        kind: 'SAVINGS',
        balance: 100,
        counts: false,
        purpose: null,
        balanceUpdatedAt: fromToday(0)
      }
    ],
    payCycles: [
      {
        start: fromToday(-10),
        end: null,
        recordedFrom: null,
        payments: [
          paid(0, { name: 'Tesco', amount: 70 }),
          paid(-5, {
            name: 'ISA top-up',
            amount: 50,
            category: 'SAVINGS',
            recurringPaymentId: 'isa-top-up',
            frequency: 'MONTHLY',
            paysInto: 'isa'
          }),
          rent(-6)
        ]
      },
      {
        start: fromToday(-38),
        end: fromToday(-11),
        recordedFrom: null,
        payments: [
          paid(-15, { name: 'Cinema', amount: 24, category: 'ENTERTAINMENT' }),
          paid(-20, { name: 'Old shop', amount: null }),
          paid(-30, { name: 'Tesco', amount: 60 }),
          rent(-34)
        ]
      },
      {
        start: fromToday(-66),
        end: fromToday(-39),
        recordedFrom: fromToday(-60),
        payments: [{ ...rent(-60), estimated: true }]
      }
    ],
    ...overrides
  });

const renderSpending = (budget = withHistory()) =>
  renderApp({ route: '/spending', api: createFakeApi({ budget }) });

const figures = () => screen.findByRole('region', { name: 'Key figures' });
const rows = () =>
  within(screen.getByRole('table', { name: 'Payments' }))
    .getAllByRole('row')
    .slice(1)
    .map(row => row.textContent);

describe('spending page', () => {
  it('opens on the current cycle against the same days of the last one', async () => {
    renderSpending();

    const cards = await figures();
    expect(cards).toHaveTextContent('Spent so far£670.00£10.00 more than last cycle at this point');
    expect(cards).toHaveTextContent('One-off£70.00£10.00 more than last cycle at this point');
    expect(cards).toHaveTextContent('Recurring£600.001 payment');
    expect(cards).toHaveTextContent('Usual cycle£684.0098% of it spent');
    expect(screen.getByText('Not counted: £50.00 into savings')).toBeInTheDocument();
    expect(rows()).toHaveLength(3);
    expect(screen.getByText('Into Cash ISA')).toBeInTheDocument();
  });

  it('steps back through the cycles as far as the first, the whole page with it', async () => {
    const { user } = renderSpending();
    const cards = await figures();
    const back = screen.getByRole('button', { name: 'Previous cycle' });
    const on = screen.getByRole('button', { name: 'Next cycle' });
    expect(on).toBeDisabled();

    await user.click(back);
    expect(cards).toHaveTextContent('Spent£684.00');
    // History starts in the one before, so there's nothing to compare with
    expect(cards).not.toHaveTextContent('than the cycle before');
    expect(cards).toHaveTextContent('The same as usual');
    expect(screen.getByText('Not counted: 1 payment with no amount recorded')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Entertainment/ })).toBeInTheDocument();
    expect(rows()).toHaveLength(4);
    expect(rows().join()).toContain('Not recorded');

    await user.click(back);
    expect(cards).toHaveTextContent('Spent£600.00Payments since');
    expect(rows().join()).toContain('About £600.00');
    expect(back).toBeDisabled();

    await user.click(on);
    await user.click(on);
    expect(cards).toHaveTextContent('Spent so far£670.00');
    expect(on).toBeDisabled();
  });

  it('opens a cycle from the bars of the last six', async () => {
    const { user } = renderSpending();
    const cards = await figures();

    await user.click(screen.getByRole('radio', { name: 'Last 6 cycles' }));
    const bars = within(screen.getByRole('group', { name: 'Pay cycles' })).getAllByRole('button');
    expect(bars).toHaveLength(3);
    expect(bars[1]).toHaveAccessibleName(/£684\.00, £84\.00 one-off, £600\.00 recurring/);

    await user.click(bars[1]);
    expect(cards).toHaveTextContent('Spent£684.00');
  });

  it('gives each day’s figures with the arrow keys', async () => {
    const { user } = renderSpending();
    await figures();
    const chart = screen.getByRole('slider', { name: 'Spent by each day' });
    expect(chart).toHaveAttribute('aria-valuetext', expect.stringMatching(/^Today · .*£670\.00/));

    chart.focus();
    await user.keyboard('{ArrowLeft}');
    expect(chart).toHaveAttribute(
      'aria-valuetext',
      expect.stringMatching(/^Day 10 · .*This cycle £600\.00, Last cycle £660\.00$/)
    );
    await user.keyboard('{Home}');
    expect(chart).toHaveAttribute('aria-valuetext', expect.stringMatching(/^Day 1 · .*£0\.00/));
    // Past today there's only the last cycle
    await user.keyboard('{End}');
    expect(chart.getAttribute('aria-valuetext')).not.toContain('This cycle');
  });

  it('narrows the payments by category, search and every cycle together', async () => {
    const { user } = renderSpending();
    await figures();
    const categories = screen.getByRole('region', { name: 'By category' });

    await user.click(within(categories).getByRole('button', { name: /^Groceries/ }));
    expect(rows()).toHaveLength(1);
    expect(screen.getByRole('table', { name: 'Payments' })).toHaveTextContent('Spent£70.00');

    await user.click(screen.getByRole('radio', { name: 'All' }));
    expect(rows()).toHaveLength(3);
    expect(screen.getByRole('table', { name: 'Payments' })).toHaveTextContent('Spent£130.00');

    await user.type(screen.getByRole('searchbox', { name: 'Search payments' }), 'rent');
    expect(screen.getByText('No payments match')).toBeInTheDocument();
    // Picked again, every category shows
    await user.click(within(categories).getByRole('button', { name: /^Groceries/ }));
    expect(rows()).toHaveLength(3);
  });

  it('shows a one-off added while it’s open', async () => {
    const { user } = renderSpending();
    await figures();

    await user.click(screen.getByRole('button', { name: 'One-off payment' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Name'), 'Shell');
    await user.type(within(dialog).getByLabelText('Amount'), '40');
    await chooseCategory(user, { dialog, category: 'Transport' });
    await user.click(within(dialog).getByRole('button', { name: /^Add/ }));

    await waitFor(async () => expect(await figures()).toHaveTextContent('Spent so far£710.00'));
    expect(rows()).toHaveLength(4);
  });

  it('says so when nothing has been spent this cycle', async () => {
    const [current, ...past] = withHistory().payCycles!;
    renderSpending(withHistory({ payCycles: [{ ...current, payments: [] }, ...past] }));

    expect(await figures()).toHaveTextContent('Spent so far£0.00£660.00 less than last cycle');
    expect(screen.getAllByText('Nothing spent yet this cycle')).toHaveLength(2);
  });

  it('asks for a first payment when there’s no history at all', async () => {
    renderSpending(freshBudget());

    expect(await screen.findByText('Payments you mark as paid show here')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'One-off payment' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Previous cycle' })).not.toBeInTheDocument();
  });

  it('shows its shape while loading, and can try again after an error', async () => {
    const { api, release } = holdCalls(createFakeApi({ budget: withHistory() }), 'Spending');
    api.failNext('Spending', { code: 'INTERNAL_SERVER_ERROR' });
    const { user } = renderApp({ route: '/spending', api });

    expect(await screen.findByText('Loading your spending')).toBeInTheDocument();
    release();
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    release();
    expect(await figures()).toHaveTextContent('£670.00');
  });

  it('lists the payments by day on a phone', async () => {
    setViewportWidth(375);
    const { user } = renderSpending();

    expect(await screen.findByRole('article', { name: 'Spent' })).toHaveTextContent(
      '£670.00£10.00 more than last cycle at this pointOne-off £70.00Recurring £600.00'
    );
    const payments = screen.getByRole('article', { name: 'Payments' });
    expect(
      within(payments)
        .getAllByRole('heading', { level: 3 })
        .map(heading => heading.textContent)[0]
    ).toBe('Today');
    await user.click(screen.getByRole('button', { name: 'Bills' }));
    expect(payments).toHaveTextContent('1 paymentSpent£600.00');

    // The bar's add button logs a one-off here
    await user.click(screen.getByRole('button', { name: 'Add one-off payment' }));
    expect(await screen.findByRole('dialog')).toHaveAccessibleName(/one-off/i);
  });

  it('shows more payments on a phone when asked', async () => {
    setViewportWidth(375);
    const payments = Array.from({ length: 25 }, (_, i) =>
      paid(-Math.floor(i / 5), { name: `Shop ${i}`, amount: 1 })
    );
    const { user } = renderSpending(
      withHistory({
        payCycles: [{ start: fromToday(-10), end: null, recordedFrom: null, payments }]
      })
    );

    const more = await screen.findByRole('button', { name: 'Show more payments' });
    expect(screen.getAllByText(/^Shop \d+$/)).toHaveLength(20);
    await user.click(more);
    expect(screen.getAllByText(/^Shop \d+$/)).toHaveLength(25);
    expect(more).not.toBeInTheDocument();
  });

  it('puts money that isn’t spent in grey, saying so', async () => {
    const [current] = withHistory().payCycles!;
    renderSpending(
      withHistory({
        accounts: [
          {
            id: 'work',
            name: 'Work card',
            kind: 'SPENDING',
            balance: 0,
            counts: false,
            purpose: null,
            balanceUpdatedAt: fromToday(0)
          }
        ],
        payCycles: [
          { ...current, payments: [paid(-1, { name: 'Lunch', amount: 9, account: 'work' })] }
        ]
      })
    );

    expect(await screen.findByText('Not in totals')).toBeInTheDocument();
    expect(screen.getByText('£9.00')).toHaveClass('text-muted');
    expect(screen.getByText('Not counted: £9.00 not in totals')).toBeInTheDocument();
    expect(await figures()).toHaveTextContent('£0.00');
  });
});
