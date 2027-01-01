import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { fakeRecurring } from '~/test/builders';
import { apiDateFromToday as fromToday } from '~/test/dates';
import { createFakeApi, FakeBudget, FakePaidPayment, freshBudget } from '~/test/fakeApi';
import { renderApp } from '~/test/renderApp';
import { resetViewport, setViewportWidth } from '~/test/viewport';

let id = 0;
const paid = (daysFromToday: number, fields: Partial<FakePaidPayment> = {}): FakePaidPayment => ({
  id: `edge-${++id}`,
  kind: 'PAID',
  recurringPaymentId: null,
  name: 'Tesco',
  amount: 10,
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

/* Ten days into a cycle with these payments, after a whole one with those */
const cyclesWith = (
  current: FakePaidPayment[],
  { last = [], ...overrides }: Partial<FakeBudget> & { last?: FakePaidPayment[] } = {}
) =>
  freshBudget({
    payCycles: [
      { start: fromToday(-10), end: null, recordedFrom: null, payments: current },
      { start: fromToday(-38), end: fromToday(-11), recordedFrom: null, payments: last }
    ],
    ...overrides
  });

const open = (budget: FakeBudget) =>
  renderApp({ route: '/spending', api: createFakeApi({ budget }) });
const figures = () => screen.findByRole('region', { name: 'Key figures' });
const table = () => screen.getByRole('table', { name: 'Payments' });

const CATEGORIES = [
  'BILLS',
  'CHARITY',
  'EATING_OUT',
  'ENTERTAINMENT',
  'EXPENSES',
  'FAMILY',
  'FINANCES',
  'GENERAL',
  'GIFTS',
  'GROCERIES',
  'HOLIDAYS',
  'INCOME',
  'PERSONAL_CARE',
  'SAVINGS',
  'SHOPPING',
  'SUBSCRIPTIONS',
  'TRANSFERS',
  'TRANSPORT'
];

describe('spending page edge cases', () => {
  afterEach(resetViewport);

  it('adds up every category at once, over £10,000, to the penny', async () => {
    const { user } = open(
      cyclesWith(
        CATEGORIES.map((category, i) =>
          paid(-1, { category, name: `Payment ${i}`, amount: i === 0 ? 10_000.1 : 0.1 })
        )
      )
    );

    // £10,000.10 and seventeen of 10p
    expect(await figures()).toHaveTextContent('Spent so far£10,001.80');
    const tile = screen.getByRole('region', { name: 'By category' });
    const bar = within(tile).getByRole('group', { name: 'Spent by category' });
    expect(bar.children).toHaveLength(18);
    const amounts: number[] = [];
    for (let page = 0; page < 3; page++) {
      if (page) await user.click(within(tile).getByRole('button', { name: /next/i }));
      const shown = within(tile).getAllByRole('listitem');
      expect(shown).toHaveLength(6);
      amounts.push(
        ...shown.map(item => Number(/£([\d,.]+\.\d\d)/.exec(item.textContent)![1].replace(',', '')))
      );
    }
    expect(amounts.reduce((total, amount) => total + amount, 0)).toBeCloseTo(10_001.8);
    expect(table()).toHaveTextContent('Spent£10,001.80');
  });

  it('spends nothing when only money in and savings were paid', async () => {
    open(
      cyclesWith([
        paid(-1, { name: 'Refund', type: 'INCOME', amount: 18 }),
        paid(-2, {
          name: 'ISA top-up',
          amount: 50,
          recurringPaymentId: 'isa-top-up',
          frequency: 'MONTHLY',
          paysInto: 'gone'
        })
      ])
    );

    // Nothing was spent in the last cycle either
    expect(await figures()).toHaveTextContent(
      'Spent so far£0.00The same as last cycle at this point'
    );
    expect(
      screen.getByText('Not counted: £50.00 into savings · £18.00 money in')
    ).toBeInTheDocument();
    expect(within(table()).getAllByRole('row')).toHaveLength(3);
    expect(table()).toHaveTextContent('Spent£0.00');
  });

  it('says what a category is when the last cycle had nothing', async () => {
    open(cyclesWith([paid(-1, { amount: 30 })]));

    const cards = await figures();
    expect(cards).toHaveTextContent('Spent so far£30.00£30.00 more than last cycle at this point');
    expect(screen.getByRole('button', { name: /^Groceries/ })).toHaveTextContent('New');
    // The usual cycle is £0.00, so there's no percentage of it
    expect(cards).toHaveTextContent(/Usual cycle£0\.00\d+ days? left/);
  });

  it('counts an overpayment as spent, and names yearly payments on the recurring card', async () => {
    open(
      cyclesWith([
        paid(-1, {
          kind: 'OVERPAYMENT',
          name: 'Loan',
          amount: 60.55,
          category: 'FINANCES',
          recurringPaymentId: 'loan',
          frequency: 'MONTHLY'
        }),
        paid(-2, {
          name: 'Car insurance',
          amount: 95,
          category: 'TRANSPORT',
          recurringPaymentId: 'car',
          frequency: 'ANNUALLY'
        })
      ])
    );

    const cards = await figures();
    expect(cards).toHaveTextContent('Spent so far£155.55');
    expect(cards).toHaveTextContent('Recurring£155.55Includes £95.00 yearly');
    expect(screen.getByText('Overpayment')).toBeInTheDocument();
  });

  it('follows paying and undoing on the dashboard without a reload', async () => {
    const { user } = open(
      cyclesWith([paid(-1, { amount: 30 })], {
        recurringPayments: [
          fakeRecurring({ id: 'rent', name: 'Rent', amount: 600, nextDueDate: fromToday(0) })
        ]
      })
    );
    expect(await figures()).toHaveTextContent('Spent so far£30.00');
    const sidebar = within(screen.getByRole('complementary', { name: 'Sidebar' }));
    const goTo = (name: string) => user.click(sidebar.getByRole('link', { name }));
    const onRent = async (action: string) => {
      await goTo('Dashboard');
      await user.click(await screen.findByRole('button', { name: 'More actions for Rent' }));
      await user.click(await screen.findByRole('menuitem', { name: action }));
      await goTo('Spending');
    };

    await onRent('Mark as paid');
    await waitFor(async () => expect(await figures()).toHaveTextContent('Spent so far£630.00'));

    await onRent('Mark as unpaid');
    await waitFor(async () => expect(await figures()).toHaveTextContent('Spent so far£30.00'));
  });

  it('keeps the keyboard’s place on a cycle’s bar once it’s opened', async () => {
    const { user } = open(cyclesWith([paid(-1)], { last: [paid(-20, { amount: 25 })] }));
    const cards = await figures();
    await user.click(screen.getByRole('radio', { name: 'Last 6 cycles' }));
    const bars = () =>
      within(screen.getByRole('group', { name: 'Pay cycles' })).getAllByRole('button');

    bars()[0].focus();
    await user.keyboard('{Enter}');

    expect(cards).toHaveTextContent('Spent£25.00');
    expect(bars()[0]).toHaveAttribute('aria-pressed', 'true');
    expect(bars()[0]).toHaveFocus();
  });

  it('clears the search when a category is picked, so its payments show', async () => {
    const { user } = open(cyclesWith([paid(-1), paid(-2, { name: 'Lidl' })]));
    await figures();
    const search = screen.getByRole('searchbox', { name: 'Search payments' });
    await user.type(search, 'cinema');
    expect(screen.getByText('No payments match')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Groceries/ }));

    expect(search).toHaveValue('');
    expect(within(table()).getAllByRole('row')).toHaveLength(3);
  });

  it('says the category once: in its column, or under the name without one', async () => {
    setViewportWidth(1440);
    open(
      cyclesWith([
        paid(-1),
        paid(-2, { name: 'Lidl', frequency: 'ANNUALLY', recurringPaymentId: 'l' })
      ])
    );
    await figures();
    const cells = () => within(table()).getAllByRole('cell');
    const nameCell = (name: string) => cells().find(cell => cell.textContent?.includes(name));
    expect(nameCell('Tesco')).not.toHaveTextContent('Groceries');
    expect(nameCell('Lidl')).toHaveTextContent('Annually');
    expect(nameCell('Lidl')).not.toHaveTextContent('Groceries');

    act(() => setViewportWidth(1000));
    expect(nameCell('Tesco')).toHaveTextContent('Groceries');
    expect(nameCell('Lidl')).toHaveTextContent('Groceries · Annually');
  });

  it('goes back to today when a touch on the day chart becomes a scroll', async () => {
    open(cyclesWith([paid(-1), paid(-9)]));
    await figures();
    const chart = screen.getByRole('slider');
    const today = chart.getAttribute('aria-valuenow');
    vi.spyOn(chart, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 300, 200));
    const touch = { pointerType: 'touch', clientX: 1 };

    fireEvent.pointerDown(chart, touch);
    fireEvent.pointerLeave(chart, touch);
    expect(chart).not.toHaveAttribute('aria-valuenow', today);

    fireEvent.pointerDown(chart, touch);
    fireEvent.pointerCancel(chart, touch);
    expect(chart).toHaveAttribute('aria-valuenow', today);
  });

  it('reads the cycles again when the day changes, as it may be payday', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date('2027-01-28T12:00:00Z'));
      const { api } = open(cyclesWith([paid(-1)]));
      await figures();
      const before = api.callsTo('Spending').length;

      vi.setSystemTime(new Date('2027-01-29T12:00:00Z'));
      act(() => void document.dispatchEvent(new Event('visibilitychange')));

      await waitFor(() => expect(api.callsTo('Spending')).toHaveLength(before + 1));
    } finally {
      vi.useRealTimers();
    }
  });
});
