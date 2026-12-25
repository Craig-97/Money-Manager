import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import { apiDate } from '~/test/dates';
import { FakeBudget, freshBudget } from '~/test/fakeApi';
import { renderApp } from '~/test/renderApp';

// Friday 2 October 2026, midday. Tesco came off the bank balance at 9am, and £957.50 is left. Only
// Date is faked.
const PAID_AT = '2026-10-02T09:00:00.000Z';
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-02T12:00:00Z'));
});
afterEach(() => vi.useRealTimers());

const joint = {
  id: 'joint',
  name: 'Joint',
  kind: 'SPENDING' as const,
  balance: 80,
  counts: true,
  purpose: null,
  balanceUpdatedAt: apiDate('2026-09-20')
};

const openEdit = async (
  overrides: Partial<FakeBudget> = {},
  tesco: Partial<FakeBudget['oneOffPayments'][number]> = {}
) => {
  const view = renderApp({
    route: '/dashboard',
    budget: freshBudget({
      bankBalance: 957.5,
      currentAccount: { balanceUpdatedAt: apiDate('2026-09-30') },
      recurringPayments: [],
      oneOffPayments: [
        {
          id: 'tesco',
          name: 'Tesco',
          amount: 42.5,
          dueDate: apiDate('2026-10-02'),
          type: 'EXPENSE',
          category: 'GROCERIES',
          paidAt: PAID_AT,
          balanceChange: -42.5,
          ...tesco
        }
      ],
      ...overrides
    })
  });
  await view.user.click(await screen.findByRole('radio', { name: /One-off/ }));
  await view.user.click(await screen.findByRole('button', { name: 'More actions for Tesco' }));
  await view.user.click(await screen.findByRole('menuitem', { name: 'Edit' }));
  const dialog = await screen.findByRole('dialog', { name: 'Edit one-off payment' });
  const form = within(dialog);
  const typeAmount = async (amount: string) => {
    await view.user.clear(form.getByLabelText('Amount'));
    await view.user.type(form.getByLabelText('Amount'), amount);
  };
  const save = () => view.user.click(form.getByRole('button', { name: 'Save changes' }));
  return { ...view, dialog, form, typeAmount, save };
};

describe('editing a one-off that has been paid', () => {
  it('shows what a new amount does to the balance, then corrects it', async () => {
    const { api, form, typeAmount, save } = await openEdit();
    expect(form.queryByRole('status')).not.toBeInTheDocument();
    await typeAmount('50');
    expect(form.getByRole('status')).toHaveTextContent('Bank balance£957.50 → £950.00');
    await save();

    expect(await screen.findByText('Saved Tesco · £7.50 off your balance')).toBeInTheDocument();
    expect(api.db.budget?.bankBalance).toBe(950);
    // The dashboard follows from the reply, without loading the budget again
    const hero = screen.getByRole('article', { name: 'Free to spend' });
    await waitFor(() => expect(hero).toHaveTextContent('£950.00'));
  });

  it('says nothing about the balance when only its name changes', async () => {
    const { user, api, form, save } = await openEdit();
    await user.type(form.getByLabelText('Name'), ' Extra');
    expect(form.queryByRole('status')).not.toBeInTheDocument();
    await save();

    expect(await screen.findByText('Saved Tesco Extra')).toBeInTheDocument();
    expect(api.db.budget?.bankBalance).toBe(957.5);
  });

  it('shows both balances when it goes out of another account', async () => {
    const { user, api, form, save } = await openEdit({ accounts: [joint] });
    await user.click(form.getByRole('button', { name: /More options/ }));
    await user.click(form.getByRole('combobox', { name: 'From' }));
    await user.click(await screen.findByRole('option', { name: /Joint/ }));

    expect(form.getAllByRole('status').map(status => status.textContent)).toEqual([
      'Current account£957.50 → £1,000.00',
      'Joint£80.00 → £37.50'
    ]);
    await save();
    expect(await screen.findByText('Saved Tesco')).toBeInTheDocument();
    expect(api.db.budget?.bankBalance).toBe(1000);
    expect(api.db.budget?.accounts?.[0].balance).toBe(37.5);
  });

  it('shows the account it came off, when pay lands somewhere else since', async () => {
    const { api, form, typeAmount, save } = await openEdit(
      { accounts: [joint] },
      { paidAccount: 'joint' }
    );
    await typeAmount('50');
    expect(form.getByRole('status')).toHaveTextContent('Joint£80.00 → £72.50');
    await save();

    expect(await screen.findByText('Saved Tesco · £7.50 off your balance')).toBeInTheDocument();
    expect(api.db.budget?.accounts?.[0].balance).toBe(72.5);
    expect(api.db.budget?.bankBalance).toBe(957.5);
  });

  it.each([
    {
      why: 'was typed in since',
      // Later the same day, so it takes the time and not just the date
      overrides: { currentAccount: { balanceUpdatedAt: '2026-10-02T10:00:00.000Z' } }
    },
    { why: 'already had it when it was logged', tesco: { balanceChange: 0 } }
  ])('leaves a balance alone that $why', async ({ overrides, tesco }) => {
    const { api, form, typeAmount, save } = await openEdit(overrides, tesco);
    await typeAmount('50');
    expect(
      form.getByText('Bank balance stays at £957.50, as it already includes this')
    ).toBeInTheDocument();
    await save();

    expect(await screen.findByText('Saved Tesco')).toBeInTheDocument();
    expect(api.db.budget?.bankBalance).toBe(957.5);
  });
});

describe('deleting a one-off that has been paid', () => {
  it('puts the money back, and says so', async () => {
    const { user, api, form } = await openEdit();
    await user.click(form.getByRole('button', { name: 'Delete' }));

    expect(
      await screen.findByText('Deleted Tesco · £42.50 added to your balance')
    ).toBeInTheDocument();
    expect(api.db.budget?.bankBalance).toBe(1000);
    const hero = screen.getByRole('article', { name: 'Free to spend' });
    await waitFor(() => expect(hero).toHaveTextContent('£1,000.00'));
  });

  it('leaves the balance alone when it already had it', async () => {
    const { user, api, form } = await openEdit({}, { balanceChange: 0 });
    await user.click(form.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Deleted Tesco')).toBeInTheDocument();
    expect(api.db.budget?.bankBalance).toBe(957.5);
  });
});
