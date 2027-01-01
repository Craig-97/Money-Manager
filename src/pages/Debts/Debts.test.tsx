import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { apiDate } from '~/test/dates';
import { holdExitAnimations } from '~/test/exitAnimation';
import {
  createFakeApi,
  FakeBudget,
  fakeRecord,
  FakeRecurringPayment,
  freshBudget
} from '~/test/fakeApi';
import { holdCalls } from '~/test/holdCalls';
import { renderApp } from '~/test/renderApp';
import { setViewportWidth } from '~/test/viewport';

// Friday 2 October 2026; payday is the last working day, Friday 30 October. Only Date is faked.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-02T09:00:00'));
});
afterEach(() => vi.useRealTimers());

interface TestDebt {
  id: string;
  name: string;
  amount: number;
  firstPaymentDate: string;
  figures: { balance: number; startingBalance: number | null; apr: number };
  fields?: Partial<FakeRecurringPayment>;
}

const debt = ({
  id,
  name,
  amount,
  firstPaymentDate,
  figures,
  fields = {}
}: TestDebt): FakeRecurringPayment => ({
  id,
  name,
  amount,
  category: 'FINANCES',
  frequency: 'MONTHLY',
  type: 'EXPENSE',
  firstPaymentDate: apiDate(firstPaymentDate),
  lastPaymentDate: null,
  thisCycle: [],
  history: [],
  renewalDate: null,
  debt: { ...figures, balanceUpdatedAt: apiDate('2026-09-15') },
  ...fields
});

// The design's three debts: two due before payday, one after
const card = () =>
  debt({
    id: 'credit-card',
    name: 'Credit card',
    amount: 150,
    firstPaymentDate: '2026-01-15',
    figures: { balance: 2340, startingBalance: 3500, apr: 24.9 },
    fields: {
      category: 'FINANCES',
      history: [
        {
          ...fakeRecord('PAID', {
            dates: [apiDate('2026-09-15')],
            balanceChange: -150,
            debt: {
              interest: 49.12,
              reduction: 100.88,
              balanceAfter: 2340
            }
          }),
          open: false
        }
      ]
    }
  });
const car = () =>
  debt({
    id: 'car-finance',
    name: 'Car finance',
    amount: 245,
    firstPaymentDate: '2024-04-26',
    figures: {
      balance: 6860,
      startingBalance: 12000,
      apr: 6.9
    }
  });
const family = () =>
  debt({
    id: 'family-loan',
    name: 'Family loan',
    amount: 100,
    firstPaymentDate: '2025-03-01',
    figures: {
      balance: 800,
      startingBalance: 1500,
      apr: 0
    }
  });

// A card paid every month for the last `count` months, newest first, all before this cycle
const longPaidCard = (count: number) => {
  const history = Array.from({ length: count }, (_, i) => {
    const date = new Date(2026, 8 - i, 15);
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-15`;
    return {
      ...fakeRecord('PAID', {
        dates: [apiDate(iso)],
        balanceChange: -150,
        debt: {
          interest: 40,
          reduction: 110,
          balanceAfter: 2340 + i * 110
        }
      }),
      open: false
    };
  });
  return { ...card(), history };
};

const budget = (recurringPayments = [card(), car(), family()]): FakeBudget =>
  freshBudget({
    cycleStartedOn: apiDate('2026-09-30'),
    oneOffPayments: [],
    recurringPayments
  });

// The names in the payoff plan's Cleared in this order
const planOrder = () =>
  within(screen.getByRole('list', { name: 'Cleared in this order:' }))
    .getAllByRole('listitem')
    .map(item => item.textContent?.match(/^(?:, )?(.+?) (?:\w{3} \d{4}|not at)/)?.[1]);

const findFigures = () => screen.findByRole('region', { name: 'Key figures' });

const renderDebts = (route = '/debts', payments?: FakeRecurringPayment[]) =>
  renderApp({ route, budget: budget(payments) });

describe('debts on desktop', () => {
  it('opens with what’s left, when it’s cleared, what it costs and what’s due', async () => {
    renderDebts();

    const figures = await findFigures();
    expect(figures).toHaveTextContent(
      'Left to pay41% paid off£10,000.00£7,000.00 of £17,000.00 paid off'
    );
    expect(figures).toHaveTextContent('Debt-freeMay 2029In 31 months, as you are now');
    expect(figures).toHaveTextContent('Each month£495.00About £88 of it is interest');
    expect(figures).toHaveTextContent('Due before payday£395.00Next: Credit card, Thu 15 Oct');
  });

  it('counts every date a debt is due before payday, and names the next one when none is', async () => {
    // On Fridays: the 2nd, 9th, 16th and 23rd, as the 30th is payday itself
    const weekly = { ...family(), amount: 10, frequency: 'WEEKLY' as const };
    weekly.firstPaymentDate = apiDate('2026-09-25');
    const { unmount } = renderDebts('/debts', [weekly]);
    expect(await findFigures()).toHaveTextContent(
      'Due before payday£40.00Next: Family loan, Fri 2 Oct'
    );
    unmount();

    renderDebts('/debts', [family()]);
    expect(await findFigures()).toHaveTextContent(
      'Due before payday£0.00Next: Family loan, Sun 1 Nov'
    );
    expect(await findFigures()).toHaveTextContent('None of it is interest');
  });

  it('lists the debts before the payoff plan, which always shows', async () => {
    renderDebts();

    await findFigures();
    const page = screen.getByRole('region', { name: 'Debts' });
    expect(
      within(page)
        .getAllByRole('heading', { level: 2 })
        .map(heading => heading.textContent)
        .slice(-3)
    ).toEqual(['Your debts', 'Payoff plan', 'Pay it off sooner']);
  });

  it('gives each month’s figures on the payoff plan with the arrow keys', async () => {
    const { user } = renderDebts();

    const chart = await screen.findByRole('slider', { name: 'What’s left each month' });
    expect(chart.getAttribute('aria-valuetext')).toMatch(
      /^Oct 2027, This plan £[\d,.]+, As you are now £[\d,.]+$/
    );
    chart.focus();
    await user.keyboard('{Home}');
    expect(chart).toHaveAttribute(
      'aria-valuetext',
      'Today, This plan £10,000.00, As you are now £10,000.00'
    );
    // The plan is cleared first, so the last month only has things as they are
    await user.keyboard('{End}');
    expect(chart).toHaveAttribute('aria-valuetext', 'May 2029, As you are now £0.00');
    expect(
      screen.getByText(/^What's left falls from £10,000 to nothing by .+, against May 2029/)
    ).toBeInTheDocument();
  });

  it('gives no total for interest on a debt that never clears, until the plan clears it', async () => {
    // £5 a month doesn't cover the car's interest; the card's payment does once it's cleared
    const { user } = renderDebts('/debts', [{ ...car(), amount: 5 }, card()]);

    const plan = await screen.findByRole('group', { name: 'This plan' });
    await user.click(screen.getByRole('radio', { name: 'Keep as is' }));
    expect(plan).toHaveTextContent('Interest to payKeeps adding upDebt-freeSame as nowNever');

    await user.click(screen.getByRole('radio', { name: 'Highest rate' }));
    expect(plan).toHaveTextContent(/Interest to pay£[\d,.]+Debt-freeCleared at last\w{3} \d{4}$/);
    // The chart goes on for a year after the plan clears, not for the fifty years as things are
    const chart = screen.getByRole('slider', { name: 'What’s left each month' });
    chart.focus();
    await user.keyboard('{End}{PageDown}');
    expect(chart.getAttribute('aria-valuetext')).toMatch(/This plan £0\.00, As you are now/);
  });

  it('doesn’t say interest keeps adding up when none of it has any', async () => {
    // £1 a month would take 800 months, past the fifty years it's followed for
    renderDebts('/debts', [{ ...family(), amount: 1 }]);

    expect(await findFigures()).toHaveTextContent('Each month£1.00None of it is interest');
    expect(screen.getByRole('group', { name: 'This plan' })).not.toHaveTextContent(
      'Keeps adding up'
    );
  });

  it('says so when more interest is added than is paid', async () => {
    renderDebts('/debts', [{ ...car(), amount: 5 }]);

    expect(await findFigures()).toHaveTextContent(
      'Each month£5.00About £39 a month is added in interest'
    );
  });

  it('leaves the plan out once everything is paid off', async () => {
    renderDebts('/debts', [
      debt({
        id: 'card',
        name: 'Old card',
        amount: 50,
        firstPaymentDate: '2026-01-15',
        figures: { balance: 0, startingBalance: 500, apr: 20 }
      })
    ]);

    expect(await findFigures()).toHaveTextContent('Debt-freeNowEverything is paid off');
    expect(screen.queryByRole('region', { name: 'Payoff plan' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Pay it off sooner' })).not.toBeInTheDocument();
  });

  it('lists each debt with its rate, payment, progress and when it clears', async () => {
    renderDebts();

    const table = await screen.findByRole('table', { name: 'Debts' });
    const rows = within(table).getAllByRole('row').slice(1);
    // Highest rate first
    expect(rows.map(row => within(row).getAllByRole('button')[0].textContent)).toEqual([
      'Credit card',
      'Car finance',
      'Family loan'
    ]);
    expect(rows[0]).toHaveTextContent('Recurring · on the 15th');
    expect(rows[2]).toHaveTextContent('Recurring · on the 1st · no interest');
    expect(rows[0]).toHaveTextContent('£150 a month · clears Jun 2028');
    expect(rows[0]).toHaveTextContent('24.9%£15033%£2,340.00');
    expect(table).toHaveTextContent('3 debts · £495 a month');
    expect(table).toHaveTextContent('Left to pay£10,000.00');
  });

  it('sorts the debts', async () => {
    const { user } = renderDebts();

    await user.click(await screen.findByRole('button', { name: 'Highest rate' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Least left' }));

    const names = within(screen.getByRole('table', { name: 'Debts' }))
      .getAllByRole('row')
      .slice(1)
      .map(row => within(row).getAllByRole('button')[0].textContent);
    expect(names).toEqual(['Family loan', 'Credit card', 'Car finance']);
  });

  it('pages a long list, totalling every debt, and starts again from page 1 on a new sort', async () => {
    const many = Array.from({ length: 9 }, (_, i) =>
      debt({
        id: `loan-${i}`,
        name: `Loan ${i + 1}`,
        amount: 50,
        firstPaymentDate: '2026-01-20',
        figures: { balance: 500, startingBalance: 1000, apr: 0 }
      })
    );
    const { user } = renderDebts('/debts', [card(), car(), family(), ...many]);

    const table = await screen.findByRole('table', { name: 'Debts' });
    expect(within(table).getAllByRole('row')).toHaveLength(11);
    expect(table).toHaveTextContent('1–10 of 12 debts');
    // Still every debt's total, whichever page shows
    expect(table).toHaveTextContent('Left to pay£14,500.00');

    await user.click(screen.getByRole('button', { name: 'Next debts' }));
    expect(table).toHaveTextContent('11–12 of 12 debts');
    expect(within(table).getAllByRole('row')).toHaveLength(3);

    await user.click(screen.getByRole('button', { name: 'Highest rate' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Least left' }));
    expect(table).toHaveTextContent('1–10 of 12 debts');
  });

  it('shows a payoff plan, and applies the extra to the first debt in its order', async () => {
    const { user, api } = renderDebts();

    expect(await findFigures()).toHaveTextContent('Debt-freeMay 2029');
    await user.click(screen.getByRole('radio', { name: '+£50' }));

    const figures = screen.getByRole('group', { name: 'This plan' });
    expect(figures).toHaveTextContent('Debt-free11 months soonerJun 2028');
    expect(figures).toHaveTextContent(/Interest to pay£308 less than now£(849|850)\.\d\d/);
    expect(figures).toHaveTextContent('Each month£495 + £50 extra£545.00');

    await user.click(screen.getByRole('button', { name: 'Pay £50 extra from October' }));

    expect(await screen.findByText('Credit card is now £200.00 a month')).toBeInTheDocument();
    expect(api.callsTo('UpdateRecurringPayment')).toEqual([
      { id: 'credit-card', input: { amount: 200 } }
    ]);
  });

  it('lists the plan in the order its debts clear, not where extra goes first', async () => {
    renderDebts();
    await findFigures();

    // The family loan has the lowest rate, so it's last in line for extra, but it clears first
    expect(planOrder()).toEqual(['Family loan', 'Credit card', 'Car finance']);
  });

  it("shows a debt's payments, with the next one due", async () => {
    const { user } = renderDebts();

    await user.click(await screen.findByRole('button', { name: 'More actions for Credit card' }));
    await user.click(screen.getByRole('menuitem', { name: 'See payments' }));

    const dialog = await screen.findByRole('dialog', { name: 'Credit card payments' });
    const rows = await within(dialog).findAllByRole('row');
    expect(rows[1]).toHaveTextContent('Thu 15 OctDue£150.00≈ £2,238');
    expect(rows[2]).toHaveTextContent('Tue 15 SepPaid£150.00£2,340');
  });

  it('shows how paying more each month clears a debt sooner, and applies it', async () => {
    const { user, api } = renderDebts();

    await user.click(await screen.findByRole('button', { name: 'More actions for Credit card' }));
    await user.click(screen.getByRole('menuitem', { name: 'Pay sooner' }));
    const dialog = await screen.findByRole('dialog', { name: 'Pay Credit card sooner' });
    expect(within(dialog).getByRole('button', { name: 'Pay more' })).toBeDisabled();

    fireEvent.change(within(dialog).getByRole('slider', { name: 'Pay extra each month' }), {
      target: { value: '50' }
    });
    expect(dialog).toHaveTextContent('6 months sooner');
    expect(dialog).toHaveTextContent('£148 less than now');

    await user.click(within(dialog).getByRole('button', { name: 'Pay £200 a month from October' }));

    expect(await screen.findByText('Credit card is now £200.00 a month')).toBeInTheDocument();
    expect(api.callsTo('UpdateRecurringPayment')).toEqual([
      { id: 'credit-card', input: { amount: 200 } }
    ]);
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Pay Credit card sooner' })
      ).not.toBeInTheDocument()
    );
  });

  it('starts Pay sooner from no extra each time it opens', async () => {
    const { user } = renderDebts();

    await user.click(await screen.findByRole('button', { name: 'More actions for Credit card' }));
    await user.click(screen.getByRole('menuitem', { name: 'Pay sooner' }));
    const dialog = await screen.findByRole('dialog', { name: 'Pay Credit card sooner' });
    fireEvent.change(within(dialog).getByRole('slider', { name: 'Pay extra each month' }), {
      target: { value: '50' }
    });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'More actions for Credit card' }));
    await user.click(screen.getByRole('menuitem', { name: 'Pay sooner' }));
    const reopened = await screen.findByRole('dialog', { name: 'Pay Credit card sooner' });
    expect(within(reopened).getByRole('slider', { name: 'Pay extra each month' })).toHaveValue('0');
  });

  it('shows a year of payments by month, paging back through the years', async () => {
    // Monthly from April 2024 to September 2026
    const { user } = renderDebts('/debts', [longPaidCard(30), car(), family()]);

    await user.click(await screen.findByRole('button', { name: 'More actions for Credit card' }));
    await user.click(screen.getByRole('menuitem', { name: 'See payments' }));
    const dialog = await screen.findByRole('dialog', { name: 'Credit card payments' });
    const thisYear = await within(dialog).findByRole('table', { name: 'Payments in 2026' });

    // The next one due, then this year's, each month under its own heading
    expect(
      within(thisYear)
        .getAllByRole('rowgroup')
        .map(group => group.getAttribute('aria-label'))
    ).toEqual(expect.arrayContaining(['October 2026', 'September 2026', 'January 2026']));
    expect(within(thisYear).getAllByRole('row')).toHaveLength(1 + 1 + 9);
    expect(within(dialog).getByRole('button', { name: 'Next year' })).toBeDisabled();

    await user.click(within(dialog).getByRole('button', { name: 'Previous year' }));
    const lastYear = await within(dialog).findByRole('table', { name: 'Payments in 2025' });
    await waitFor(() => expect(within(lastYear).getAllByRole('row')).toHaveLength(1 + 12));

    await user.click(within(dialog).getByRole('button', { name: 'Previous year' }));
    const oldest = await within(dialog).findByRole('table', { name: 'Payments in 2024' });
    await waitFor(() => expect(within(oldest).getAllByRole('row')).toHaveLength(1 + 9));
    // The first year there is, so there's nothing older
    expect(within(dialog).getByRole('button', { name: 'Previous year' })).toBeDisabled();
  });

  it('keeps See payments as it was while Log an overpayment opens from it', async () => {
    holdExitAnimations();
    const { user } = renderDebts();

    await user.click(await screen.findByRole('button', { name: 'More actions for Car finance' }));
    await user.click(screen.getByRole('menuitem', { name: 'See payments' }));
    const payments = await screen.findByRole('dialog', { name: 'Car finance payments' });
    await user.click(within(payments).getByRole('button', { name: 'Log an overpayment' }));

    const overpayment = await screen.findByRole('dialog', { name: 'Log an overpayment' });
    // Opened for Car finance, so it doesn't ask which debt
    expect(within(overpayment).queryByRole('combobox', { name: 'Debt' })).not.toBeInTheDocument();
    expect(overpayment).toHaveTextContent('£6,860.00 left on Car finance');
    const closing = screen
      .getAllByRole('dialog', { hidden: true })
      .find(dialog => dialog.getAttribute('data-state') === 'closed')!;
    // Hidden from screen readers under the new dialog, so its title is checked as it reads
    expect(closing).toHaveTextContent('Car finance payments');
  });

  it('logs an overpayment, which can be taken back', async () => {
    const { user, api } = renderDebts();

    await user.click(await screen.findByRole('button', { name: 'Log an overpayment' }));
    const dialog = await screen.findByRole('dialog', { name: 'Log an overpayment' });
    // From the header it asks which debt
    expect(within(dialog).getByRole('combobox', { name: 'Debt' })).toHaveTextContent('Credit card');
    await user.type(within(dialog).getByLabelText('Amount'), '3000');
    await user.tab();
    expect(within(dialog).getByText("That's more than the £2,340.00 left")).toBeInTheDocument();

    await user.clear(within(dialog).getByLabelText('Amount'));
    await user.type(within(dialog).getByLabelText('Amount'), '200');
    await user.click(within(dialog).getByRole('button', { name: 'Log overpayment' }));

    expect(
      await screen.findByText('£200.00 paid off Credit card · off your balance')
    ).toBeInTheDocument();
    expect(api.callsTo('LogDebtOverpayment')).toEqual([
      {
        input: {
          budgetId: 'budget-1',
          recurringPaymentId: 'credit-card',
          amount: 200,
          balance: 2340
        }
      }
    ]);
    // The reply names the record, so there's no fetching of the year's history to find it
    expect(api.callsTo('PaymentHistory')).toHaveLength(0);
    expect(await findFigures()).toHaveTextContent(
      '£9,800.00£7,200.00 of £17,000.00 paid off, £200.00 since payday'
    );

    await user.click(screen.getByRole('button', { name: 'Undo' }));

    expect(await screen.findByText('Took back the overpayment on Credit card')).toBeInTheDocument();
    expect(api.callsTo('UndoDebtOverpayment')).toHaveLength(1);
    expect(await findFigures()).toHaveTextContent('£10,000.00');
    expect(await findFigures()).not.toHaveTextContent('since payday');
  });

  it('takes an undone overpayment out of the payments, straight away and on opening again', async () => {
    const { user } = renderDebts();
    const seePayments = async () => {
      await user.click(await screen.findByRole('button', { name: 'More actions for Credit card' }));
      await user.click(screen.getByRole('menuitem', { name: 'See payments' }));
      return screen.findByRole('dialog', { name: 'Credit card payments' });
    };

    // Opened before the overpayment, so the list it read then is out of date after it
    const before = await seePayments();
    await within(before).findByText('Paid');
    await user.click(within(before).getByRole('button', { name: 'Log an overpayment' }));
    const overpayment = await screen.findByRole('dialog', { name: 'Log an overpayment' });
    await user.type(within(overpayment).getByLabelText('Amount'), '200');
    await user.click(within(overpayment).getByRole('button', { name: 'Log overpayment' }));
    await waitFor(() => expect(overpayment).not.toBeInTheDocument());

    const payments = await seePayments();
    expect(await within(payments).findByText('Overpayment')).toBeInTheDocument();
    await user.click(within(payments).getByRole('button', { name: 'Undo' }));

    await waitFor(() =>
      expect(within(payments).queryByText('Overpayment')).not.toBeInTheDocument()
    );
    expect(within(payments).getByText('Paid')).toBeInTheDocument();
    expect(payments).toHaveTextContent('£2,340.00 left');

    // Closing keeps what it showed while it animates away
    holdExitAnimations();
    await user.click(within(payments).getByRole('button', { name: 'Close' }));
    expect(payments).toHaveAttribute('data-state', 'closed');
    expect(payments).toHaveTextContent('Paid');
    expect(payments).not.toHaveTextContent('Overpayment');
  });

  it('opens a debt from its name: what is left, and its small dialogs with a way back', async () => {
    const { user } = renderDebts();

    const table = await screen.findByRole('table', { name: 'Debts' });
    await user.click(within(table).getByRole('button', { name: 'Credit card' }));
    const view = await screen.findByRole('dialog', { name: 'Credit card' });
    // When it clears at its own payment, as the table and Pay sooner have it
    expect(view).toHaveTextContent('£2,340.00 left');
    expect(view).toHaveTextContent('24.9% · £150 a month · clears Jun 2028');
    expect(view).toHaveTextContent('33% paid off');

    await user.click(within(view).getByRole('button', { name: 'Pay sooner' }));
    const sooner = await screen.findByRole('dialog', { name: 'Pay Credit card sooner' });
    await user.click(within(sooner).getByRole('button', { name: 'Back to Credit card' }));

    const again = await screen.findByRole('dialog', { name: 'Credit card' });
    await user.click(within(again).getByRole('button', { name: 'See payments' }));
    const payments = await screen.findByRole('dialog', { name: 'Credit card payments' });
    expect(
      within(payments).getByRole('button', { name: 'Back to Credit card' })
    ).toBeInTheDocument();
    await user.click(within(payments).getByRole('button', { name: 'Back to Credit card' }));

    await user.click(
      within(await screen.findByRole('dialog', { name: 'Credit card' })).getByRole('button', {
        name: 'Edit debt'
      })
    );
    const form = await screen.findByRole('dialog', { name: 'Edit debt' });
    // From Debts it's always a debt
    expect(within(form).queryByRole('switch')).not.toBeInTheDocument();
  });

  it('updates a balance from a statement, showing when it now clears', async () => {
    const { user, api } = renderDebts();

    await user.click(await screen.findByRole('button', { name: 'More actions for Car finance' }));
    await user.click(screen.getByRole('menuitem', { name: 'Update balance' }));

    const dialog = await screen.findByRole('dialog', { name: 'Update balance' });
    const field = within(dialog).getByLabelText('Balance now');
    expect(field).toHaveValue('6,860.00');
    await waitFor(() => expect(field).toHaveFocus());
    // From the menu, so there's nothing to go back to
    expect(
      within(dialog).queryByRole('button', { name: 'Back to Car finance' })
    ).not.toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Save balance' })).toBeDisabled();

    await user.clear(field);
    await user.type(field, '6000');
    expect(within(dialog).getByRole('status')).toHaveTextContent(
      /^Cleared\w{3} \d{4} → \w{3} \d{4}$/
    );
    await user.click(within(dialog).getByRole('button', { name: 'Save balance' }));

    expect(await screen.findByText('Car finance has £6,000.00 left')).toBeInTheDocument();
    // The rate and what it started at stay as they are
    expect(api.callsTo('UpdateRecurringPayment')).toEqual([
      {
        id: 'car-finance',
        input: { debt: { balance: 6000, apr: 6.9, startingBalance: 12000 } }
      }
    ]);
  });

  it('deletes a debt', async () => {
    const { user } = renderDebts();

    await user.click(await screen.findByRole('button', { name: 'More actions for Family loan' }));
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));

    expect(await screen.findByText('Deleted Family loan')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Family loan' })).not.toBeInTheDocument();
  });

  it('offers to add one when there are none', async () => {
    const { user } = renderDebts('/debts', []);

    expect(await screen.findByText('No debts yet')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Log an overpayment' })).not.toBeInTheDocument();

    await user.click(
      within(screen.getByRole('region', { name: 'Your debts' })).getByRole('button', {
        name: 'Add a debt'
      })
    );

    expect(await screen.findByRole('dialog', { name: 'Add a debt' })).toBeInTheDocument();
  });
});

// A mortgage with its fixed rate ending on Monday 1 March 2027
const mortgage = () =>
  debt({
    id: 'mortgage',
    name: 'Mortgage',
    amount: 750,
    firstPaymentDate: '2025-10-28',
    figures: { balance: 148200, startingBalance: 165000, apr: 4.29 },
    fields: {
      debt: {
        balance: 148200,
        startingBalance: 165000,
        apr: 4.29,
        balanceUpdatedAt: apiDate('2026-09-15'),
        rateEndsOn: apiDate('2027-03-01')
      }
    }
  });

// What the plan says for a strategy and an extra: its figures, then the order the debts clear in
describe('the payoff plan', () => {
  // £5 a month doesn't cover its interest
  const storeCard = () => ({ ...car(), id: 'store-card', name: 'Store card', amount: 5 });
  const planText = () => screen.getByRole('group', { name: 'This plan' }).textContent;
  const pick = async (
    user: ReturnType<typeof renderDebts>['user'],
    { strategy, extra }: { strategy: string; extra: string }
  ) => {
    await user.click(screen.getByRole('radio', { name: strategy }));
    await user.click(screen.getByRole('radio', { name: extra }));
  };

  // As the page gave them before the plan moved under the debts
  it.each([
    {
      strategy: 'Highest rate',
      extra: 'Nothing extra',
      free: '8 months soonerSep 2028',
      saved: '£170 less than now',
      from: null
    },
    {
      strategy: 'Highest rate',
      extra: '+£200',
      free: '15 months soonerFeb 2028',
      saved: '£552 less than now',
      from: 'October'
    },
    {
      strategy: 'Smallest first',
      extra: '+£50',
      free: '11 months soonerJun 2028',
      saved: '£282 less than now',
      from: 'November'
    },
    {
      strategy: 'Keep as is',
      extra: 'Nothing extra',
      free: 'Same as nowMay 2029',
      saved: 'Same as now',
      from: null
    }
  ])('works out $strategy with $extra', async ({ strategy, extra, free, saved, from }) => {
    const { user } = renderDebts();
    await findFigures();
    await pick(user, { strategy, extra });

    expect(planText()).toContain(`Debt-free${free}`);
    expect(planText()).toContain(`Interest to pay${saved}`);
    const apply = screen.queryByRole('button', { name: /^Pay £\d+ extra from/ });
    if (from) expect(apply).toHaveTextContent(`Pay ${extra.slice(1)} extra from ${from}`);
    else expect(apply).not.toBeInTheDocument();
  });

  it('applies the extra to the smallest debt when that goes first, then starts from nothing extra', async () => {
    const { user, api } = renderDebts();
    await findFigures();
    await pick(user, { strategy: 'Smallest first', extra: '+£100' });
    await user.click(screen.getByRole('button', { name: 'Pay £100 extra from November' }));

    expect(await screen.findByText('Family loan is now £200.00 a month')).toBeInTheDocument();
    expect(api.callsTo('UpdateRecurringPayment')).toEqual([
      { id: 'family-loan', input: { amount: 200 } }
    ]);
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Nothing extra' })).toBeChecked());
    expect(screen.queryByRole('button', { name: /^Pay £/ })).not.toBeInTheDocument();
    expect(await findFigures()).toHaveTextContent('Each month£595.00');
  });

  it('follows a debt that never clears, alone, until some extra clears it', async () => {
    const { user } = renderDebts('/debts', [storeCard()]);

    expect(await findFigures()).toHaveTextContent('Debt-freeNeverNot cleared at these payments');
    expect(planOrder()).toEqual(['Store card']);
    const chart = () => screen.getByRole('slider', { name: 'What’s left each month' });
    expect(chart()).toHaveAttribute('aria-valuemax', '61');
    expect(
      screen.getByText("What's left stays above nothing for as far as the chart goes")
    ).toBeInTheDocument();

    await pick(user, { strategy: 'Keep as is', extra: '+£200' });
    expect(planText()).toContain('Debt-freeCleared at lastDec 2029');
    // 38 months to clear it, and a year more of how it is now
    expect(chart()).toHaveAttribute('aria-valuemax', String(38 + 12 + 1));
    chart().focus();
    await user.keyboard('{End}');
    expect(chart().getAttribute('aria-valuetext')).toMatch(/^Dec 2030, As you are now £8,848\.78$/);
  });

  it('clears a debt that never would by moving the others’ payments to it', async () => {
    renderDebts('/debts', [storeCard(), card(), family()]);

    expect(await findFigures()).toHaveTextContent('Debt-freeNever');
    expect(planText()).toContain('Debt-freeCleared at lastSep 2030');
    expect(planOrder()).toEqual(['Family loan', 'Credit card', 'Store card']);
  });

  it('can be worked from the keyboard', async () => {
    const { user } = renderDebts();
    await findFigures();

    screen.getByRole('radio', { name: 'Nothing extra' }).focus();
    await user.keyboard('{ArrowRight}');
    await user.keyboard(' ');
    expect(screen.getByRole('radio', { name: '+£50' })).toBeChecked();
    // Choosing it again keeps it
    await user.keyboard(' ');
    expect(screen.getByRole('radio', { name: '+£50' })).toBeChecked();
    await user.tab();
    expect(screen.getByRole('button', { name: /^Pay £50 extra/ })).toHaveFocus();
  });
});

describe('the debts’ key figures', () => {
  const paidOffCard = () =>
    debt({
      id: 'old-card',
      name: 'Old card',
      amount: 50,
      firstPaymentDate: '2026-01-05',
      figures: { balance: 0, startingBalance: 500, apr: 20 }
    });

  it('opens with four cards, or one on a phone, the purple one first', async () => {
    renderDebts();

    const figures = await findFigures();
    expect(
      within(figures)
        .getAllByRole('heading', { level: 2 })
        .map(heading => heading.textContent)
    ).toEqual(['Left to pay', 'Debt-free', 'Each month', 'Due before payday']);
    expect(figures.children).toHaveLength(4);
    expect(figures.children[0]).toHaveClass('bg-hero-bg');

    act(() => setViewportWidth(375));
    onTestFinished(() => setViewportWidth(1440));
    expect(await findFigures()).toHaveClass('bg-hero-bg');
    // Your debts still comes before the plan
    expect(
      within(screen.getByRole('region', { name: 'Debts' }))
        .getAllByRole('heading', { level: 2 })
        .map(heading => heading.textContent)
    ).toEqual(['Left to pay', 'Your debts', 'Payoff plan', 'Pay it off sooner']);
  });

  it('names the next debt the total counts, not one that’s already paid off', async () => {
    const { unmount } = renderDebts('/debts', [paidOffCard(), card()]);
    // The old card's date is sooner, but there's nothing left on it to pay
    expect(await findFigures()).toHaveTextContent(
      'Due before payday£150.00Next: Credit card, Thu 15 Oct'
    );
    unmount();

    renderDebts('/debts', [paidOffCard()]);
    expect(await findFigures()).toHaveTextContent('Due before payday£0.00Nothing due');
  });

  it('gives the interest when only a debt without any never clears', async () => {
    const { user } = renderDebts('/debts', [car(), { ...family(), amount: 1 }]);
    await findFigures();
    await user.click(screen.getByRole('radio', { name: 'Keep as is' }));

    expect(screen.getByRole('group', { name: 'This plan' })).toHaveTextContent(
      /Interest to paySame as now£\d/
    );
  });

  it('calls a debt due today next, and looks past payday over one that’s paid off', async () => {
    const { unmount } = renderDebts('/debts', [
      paidOffCard(),
      { ...car(), firstPaymentDate: apiDate('2026-01-02') }
    ]);
    expect(await findFigures()).toHaveTextContent(
      'Due before payday£245.00Next: Car finance, Fri 2 Oct'
    );
    unmount();

    // Paid off on 5 October, and the family loan isn't due until 1 November
    renderDebts('/debts', [paidOffCard(), family()]);
    expect(await findFigures()).toHaveTextContent(
      'Due before payday£0.00Next: Family loan, Sun 1 Nov'
    );
  });

  it('counts an overdue debt and what’s left of a last payment, but not a quarter further off', async () => {
    renderDebts('/debts', [
      // Gone by unpaid on Monday, and due again on 28 October
      { ...car(), nextDueDate: apiDate('2026-09-28'), firstPaymentDate: apiDate('2026-01-28') },
      debt({
        id: 'nearly',
        name: 'Nearly done',
        amount: 100,
        firstPaymentDate: '2026-01-20',
        figures: { balance: 30, startingBalance: null, apr: 0 }
      }),
      {
        ...debt({
          id: 'quarterly',
          name: 'Quarterly loan',
          amount: 300,
          firstPaymentDate: '2026-08-10',
          figures: { balance: 3000, startingBalance: 3000, apr: 0 }
        }),
        frequency: 'QUARTERLY'
      }
    ]);

    // £245 twice and the last £30
    expect(await findFigures()).toHaveTextContent(
      'Due before payday£520.00Overdue: Car finance, Mon 28 Sep'
    );
    // £245 and £100, and £300 a quarter; the one with no starting balance started at what's left
    expect(await findFigures()).toHaveTextContent('Each month£445.00');
    expect(await findFigures()).toHaveTextContent('£5,140.00 of £15,030.00 paid off');
  });

  it('shows balances over £100,000 and long names in full', async () => {
    const name = 'Mortgage on the house in Stratford-upon-Avon';
    renderDebts('/debts', [{ ...mortgage(), name }]);

    expect(await findFigures()).toHaveTextContent('£148,200.00£16,800.00 of £165,000.00 paid off');
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toMatch(/This plan £1\d\d,/);
    expect(screen.getByRole('button', { name })).toBeInTheDocument();
  });
});

describe('the debts page’s states', () => {
  it('shows its shape while loading, and can try again after an error', async () => {
    const { api, release } = holdCalls(createFakeApi({ budget: budget() }), 'Budget');
    api.failNext('Budget', { code: 'INTERNAL_SERVER_ERROR' });
    const { user } = renderApp({ route: '/debts', api });

    expect(await screen.findByText('Loading your budget')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Debts' })).toHaveAttribute('aria-busy', 'true');
    release();
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    release();
    expect(await findFigures()).toHaveTextContent('£10,000.00');
  });
});

describe('a debt’s rate end on desktop', () => {
  it('says when the rate ends under the APR, and in the debt’s view', async () => {
    const { user } = renderDebts('/debts', [card(), mortgage()]);

    const table = await screen.findByRole('table', { name: 'Debts' });
    const rows = within(table).getAllByRole('row').slice(1);
    // With the second decimal the rate has, and only on the debt that has one
    expect(rows[0]).toHaveTextContent('24.9%£150');
    expect(rows[1]).toHaveTextContent('4.29%until 1 Mar 2027');
    expect(rows[0]).not.toHaveTextContent('until');

    await user.click(within(table).getByRole('button', { name: 'Mortgage' }));
    const view = await screen.findByRole('dialog', { name: 'Mortgage' });
    expect(view).toHaveTextContent('Fixed rate ends Mon 1 Mar 2027');
  });

  it('leaves the line out of a debt’s view with no rate end', async () => {
    const { user } = renderDebts();

    await user.click(
      within(await screen.findByRole('table', { name: 'Debts' })).getByRole('button', {
        name: 'Credit card'
      })
    );

    expect(await screen.findByRole('dialog', { name: 'Credit card' })).not.toHaveTextContent(
      'rate ends'
    );
  });
});

describe('a debt’s rate end on mobile', () => {
  beforeEach(() => setViewportWidth(390));

  it('says when the rate ends after the APR, and in the debt’s view', async () => {
    const { user } = renderDebts('/debts', [card(), mortgage()]);

    const list = await screen.findByRole('region', { name: 'Your debts' });
    const row = within(list).getByRole('button', { name: /^Mortgage/ });
    expect(row).toHaveTextContent('4.29% until 1 Mar 2027 · £750 on the 28th');

    await user.click(row);
    expect(await screen.findByRole('dialog', { name: 'Mortgage' })).toHaveTextContent(
      'Fixed rate ends Mon 1 Mar 2027'
    );
  });
});

describe('debts on mobile', () => {
  beforeEach(() => setViewportWidth(390));

  const openDebt = async (user: ReturnType<typeof renderDebts>['user'], name: string) => {
    const list = await screen.findByRole('region', { name: 'Your debts' });
    await user.click(within(list).getByRole('button', { name: new RegExp(`^${name}`) }));
    return screen.findByRole('dialog', { name });
  };

  it('lists the debts, each opening its view as a sheet, as a payment does', async () => {
    const { user } = renderDebts();

    const list = await screen.findByRole('region', { name: 'Your debts' });
    expect(within(list).getByRole('button', { name: /^Credit card/ })).toHaveTextContent(
      'Credit card£2,34024.9% · £150 on the 15th'
    );

    const view = await openDebt(user, 'Credit card');
    expect(view).toHaveTextContent('£2,340.00 left');
    expect(within(view).getByRole('button', { name: 'Update balance' })).toBeInTheDocument();
  });

  it('shows how much is paid off, overall and since payday', async () => {
    const { user } = renderDebts();

    const figures = await findFigures();
    expect(figures).toHaveTextContent(
      'Left to pay41% paid off£10,000.00£7,000.00 of £17,000.00 paid off'
    );
    expect(figures).toHaveTextContent('Debt-freeMay 2029Each month£495.00Due before payday£395.00');
    expect(figures).not.toHaveTextContent('since payday');

    // An overpayment counts towards it
    const view = await openDebt(user, 'Credit card');
    await user.click(within(view).getByRole('button', { name: 'Log an overpayment' }));
    const dialog = await screen.findByRole('dialog', { name: 'Log an overpayment' });
    await user.type(within(dialog).getByLabelText('Amount'), '100');
    await user.click(within(dialog).getByRole('button', { name: 'Log overpayment' }));

    await waitFor(() => expect(figures).toHaveTextContent('paid off, £100.00 since payday'));
  });

  it('lists the plan in the order its debts clear, one that never does last', async () => {
    // £5 a month doesn't cover the car's interest, and keeping each payment means nothing else helps
    const { user } = renderDebts('/debts', [{ ...car(), amount: 5 }, card(), family()]);

    await user.click(await screen.findByRole('radio', { name: 'Keep as is' }));

    expect(await findFigures()).toHaveTextContent('Debt-freeNever');
    // Followed for five years rather than the fifty it's worked out over
    const chart = screen.getByRole('slider', { name: 'What’s left each month' });
    expect(chart).toHaveAttribute('aria-valuemax', '61');
    expect(planOrder()).toEqual(['Family loan', 'Credit card', 'Car finance']);
  });

  it('steps through the orders with the sort button', async () => {
    const { user } = renderDebts();

    const sort = await screen.findByRole('button', { name: /^Sorted by highest rate/ });
    await user.click(sort);

    expect(sort).toHaveTextContent('Most left');
  });

  it('opens Pay sooner from the debt', async () => {
    const { user } = renderDebts();

    const view = await openDebt(user, 'Credit card');
    await user.click(within(view).getByRole('button', { name: 'Pay sooner' }));

    const sheet = await screen.findByRole('dialog', { name: 'Pay Credit card sooner' });
    expect(within(sheet).getByRole('slider', { name: 'Pay extra each month' })).toBeInTheDocument();
  });

  it("shows a debt's payments as rows, with a way back to the debt", async () => {
    const { user } = renderDebts();

    const view = await openDebt(user, 'Credit card');
    await user.click(within(view).getByRole('button', { name: 'See payments' }));
    const sheet = await screen.findByRole('dialog', { name: 'Credit card payments' });
    expect(await within(sheet).findByText('Due in 13 days')).toBeInTheDocument();
    expect(within(sheet).getByText('About £49 was interest')).toBeInTheDocument();
    // Rows, not the desktop's columns
    expect(within(sheet).queryByRole('table')).not.toBeInTheDocument();

    await user.click(within(sheet).getByRole('button', { name: 'Back to Credit card' }));
    expect(await screen.findByRole('dialog', { name: 'Credit card' })).toBeInTheDocument();
  });

  it('takes back an overpayment from last year, keeping the older years showing', async () => {
    // Before January's payday, so December's overpayment can still be undone
    vi.setSystemTime(new Date('2027-01-05T09:00:00'));
    const overpaid = card();
    overpaid.history = [
      fakeRecord('OVERPAYMENT', {
        dates: [apiDate('2026-12-31')],
        balanceChange: -200,
        debt: { interest: 0, reduction: 200, balanceAfter: 2340 }
      }),
      ...(overpaid.history ?? [])
    ];
    const { user } = renderApp({
      route: '/debts',
      budget: { ...budget([overpaid, car(), family()]), cycleStartedOn: apiDate('2026-12-31') }
    });

    const view = await openDebt(user, 'Credit card');
    await user.click(within(view).getByRole('button', { name: 'See payments' }));
    const sheet = await screen.findByRole('dialog', { name: 'Credit card payments' });
    await user.click(await within(sheet).findByRole('button', { name: 'Show older payments' }));
    await user.click(await within(sheet).findByRole('button', { name: 'Undo' }));

    await waitFor(() => expect(within(sheet).queryByText('Overpayment')).not.toBeInTheDocument());
    expect(within(sheet).getByRole('region', { name: 'September 2026' })).toBeInTheDocument();
    expect(sheet).toHaveTextContent('£2,540.00 left');
  });

  it("shows this year of a debt's payments by month, adding older years when asked", async () => {
    // Monthly from August 2025 to September 2026
    const { user } = renderApp({
      route: '/debts',
      api: createFakeApi({ budget: budget([longPaidCard(14), car(), family()]) })
    });

    const view = await openDebt(user, 'Credit card');
    await user.click(within(view).getByRole('button', { name: 'See payments' }));
    const sheet = await screen.findByRole('dialog', { name: 'Credit card payments' });
    expect(
      await within(sheet).findByRole('region', { name: 'September 2026' })
    ).toBeInTheDocument();
    expect(within(sheet).getAllByRole('listitem')).toHaveLength(1 + 9);

    await user.click(within(sheet).getByRole('button', { name: 'Show older payments' }));

    await waitFor(() => expect(within(sheet).getAllByRole('listitem')).toHaveLength(1 + 14));
    expect(within(sheet).getByRole('region', { name: 'August 2025' })).toBeInTheDocument();
    // That was the last year there is
    expect(
      within(sheet).queryByRole('button', { name: 'Show older payments' })
    ).not.toBeInTheDocument();
    expect(within(sheet).getByRole('button', { name: 'Log an overpayment' })).toBeInTheDocument();
  });

  it('adds a debt from the nav on Debts, and marks More as current', async () => {
    const { user } = renderDebts();

    const nav = (await screen.findAllByRole('navigation', { name: 'Main' })).find(element =>
      within(element).queryByRole('button', { name: 'More' })
    )!;
    expect(within(nav).getByRole('button', { name: 'More' })).toHaveAttribute('data-current');

    await user.click(within(nav).getByRole('button', { name: 'Add a debt' }));

    expect(await screen.findByRole('dialog', { name: 'Add a debt' })).toBeInTheDocument();
  });
});

describe('a debt paid off', () => {
  // Car finance due on 26 October, with £41.40 of interest counted up to then
  const carDue = () => {
    const due = car();
    return {
      ...due,
      nextDueDate: apiDate('2026-10-26'),
      debt: { ...due.debt!, accrued: 41.4, accruedTo: apiDate('2026-10-26') }
    };
  };

  it('says what’s built up on a debt in its view, which goes on before the payment comes off', async () => {
    const { user } = renderDebts('/debts', [carDue()]);

    const table = await screen.findByRole('table', { name: 'Debts' });
    await user.click(within(table).getByRole('button', { name: 'Car finance' }));
    const view = await screen.findByRole('dialog', { name: 'Car finance' });
    expect(view).toHaveTextContent('Pending interest £41.40Added Mon 26 Oct');
    expect(view).toHaveTextContent(
      'An estimate worked out on each day’s balance since Sat 26 Sep. The payment comes off after it.'
    );
  });

  it('says what paying a debt took off what’s owed, after its interest', async () => {
    const { user } = renderDebts('/recurring', [carDue()]);

    await user.click(await screen.findByRole('button', { name: 'More actions for Car finance' }));
    await user.click(screen.getByRole('menuitem', { name: 'Mark as paid' }));

    expect(
      await screen.findByText(
        'Car finance marked as paid · £245.00 off your balance · £203.60 off what you owe, after £41.40 interest'
      )
    ).toBeInTheDocument();
  });

  it('says a skipped debt payment’s interest still builds up', async () => {
    const { user } = renderDebts('/recurring', [carDue()]);

    await user.click(await screen.findByRole('button', { name: 'More actions for Car finance' }));
    await user.click(screen.getByRole('menuitem', { name: 'Skip this cycle' }));

    expect(
      await screen.findByText(
        'Car finance skipped this cycle · its interest still builds up until the next payment'
      )
    ).toBeInTheDocument();
  });

  it('offers to delete it once its last payment is marked paid', async () => {
    const last = debt({
      id: 'loan',
      name: 'Old loan',
      amount: 100,
      firstPaymentDate: '2025-10-15',
      figures: { balance: 60, startingBalance: 1200, apr: 0 },
      // As the API sends it, so the fake API can pay it
      fields: { nextDueDate: apiDate('2026-10-15') }
    });
    const { user, api } = renderDebts('/recurring', [last]);

    await user.click(await screen.findByRole('button', { name: 'More actions for Old loan' }));
    await user.click(screen.getByRole('menuitem', { name: 'Mark as paid' }));

    expect(await screen.findByText('Old loan is paid off')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    // It asks first, and says the history stays
    const dialog = await screen.findByRole('dialog', { name: 'Delete Old loan?' });
    expect(dialog).toHaveTextContent('stays in your account history');
    expect(api.callsTo('BatchDeleteRecurringPayments')).toHaveLength(0);
    await user.click(within(dialog).getByRole('button', { name: 'Keep it' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Delete Old loan?' })).not.toBeInTheDocument()
    );
    expect(api.callsTo('BatchDeleteRecurringPayments')).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'More actions for Old loan' })).toBeInTheDocument();
  });

  it('deletes it once that is confirmed, saying its history is kept', async () => {
    const last = debt({
      id: 'loan',
      name: 'Old loan',
      amount: 100,
      firstPaymentDate: '2025-10-15',
      figures: { balance: 60, startingBalance: 1200, apr: 0 },
      fields: { nextDueDate: apiDate('2026-10-15') }
    });
    const { user, api } = renderDebts('/recurring', [last]);
    await user.click(await screen.findByRole('button', { name: 'More actions for Old loan' }));
    await user.click(screen.getByRole('menuitem', { name: 'Mark as paid' }));
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await user.click(
      within(await screen.findByRole('dialog', { name: 'Delete Old loan?' })).getByRole('button', {
        name: 'Delete'
      })
    );

    expect(await screen.findByText('Deleted Old loan · its history is kept')).toBeInTheDocument();
    expect(api.callsTo('BatchDeleteRecurringPayments')).toEqual([{ ids: ['loan'] }]);
  });

  it('puts back only what the last payment took when it is undone', async () => {
    const last = debt({
      id: 'loan',
      name: 'Old loan',
      amount: 100,
      firstPaymentDate: '2025-10-15',
      figures: { balance: 30, startingBalance: 1200, apr: 0 },
      fields: { nextDueDate: apiDate('2026-10-15') }
    });
    const { user, api } = renderDebts('/recurring', [last]);

    await user.click(await screen.findByRole('button', { name: 'More actions for Old loan' }));
    await user.click(screen.getByRole('menuitem', { name: 'Mark as paid' }));
    expect(await screen.findByText('Old loan is paid off')).toBeInTheDocument();
    // Only the £30 owed came off, and the payment has ended
    expect(api.callsTo('MarkPaymentsPaid')).toHaveLength(1);

    await user.click(await screen.findByRole('button', { name: 'More actions for Old loan' }));
    await user.click(screen.getByRole('menuitem', { name: 'Mark as unpaid' }));

    expect(
      await screen.findByText('Old loan marked as unpaid · £30.00 added to your balance')
    ).toBeInTheDocument();
  });
});

describe('debts on the dashboard', () => {
  it('says what is left under a debt, as Recurring does, on desktop and mobile', async () => {
    renderDebts('/dashboard');

    const row = (await screen.findByRole('button', { name: 'Credit card' })).closest(
      '[role="row"]'
    )!;
    expect(row).toHaveTextContent('£2,340 left');

    setViewportWidth(390);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Credit card' })).toHaveTextContent(
        'Credit card£2,340 left'
      )
    );
  });
});

describe('debts on the recurring page', () => {
  it('shows each debt with what is left, and on mobile a card for them all', async () => {
    renderDebts('/recurring');

    const row = (await screen.findByRole('button', { name: 'Credit card' })).closest(
      '[role="row"]'
    )!;
    expect(row).toHaveTextContent('£2,340 left');

    // Its quick view offers the debt's own view
    const { user } = { user: (await import('@testing-library/user-event')).default.setup() };
    await user.click(screen.getByRole('button', { name: 'Credit card' }));
    const quick = await screen.findByRole('dialog', { name: 'Credit card' });
    expect(quick).toHaveTextContent('Monthly · Debt · £2,340.00 left');
    await user.click(within(quick).getByRole('button', { name: 'View debt' }));
    expect(await screen.findByRole('button', { name: 'Update balance' })).toBeInTheDocument();
    await user.keyboard('{Escape}');

    setViewportWidth(390);
    const card = await screen.findByRole('link', { name: /£10,000 left/ });
    expect(card).toHaveTextContent('£10,000 left · debt-free about May 2029');
    expect(card).toHaveAttribute('href', '/debts');
  });
});
