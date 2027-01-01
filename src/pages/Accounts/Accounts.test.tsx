import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { act, screen, waitFor, within } from '@testing-library/react';
import { useSetupAccountsStore } from '~/state/setupAccounts';
import { apiDate } from '~/test/dates';
import { onIPhone } from '~/test/device';
import {
  createFakeApi,
  CURRENT_ACCOUNT_ID,
  DEFAULT_BUDGET,
  FakeAccount,
  FakeBudget,
  freshBudget
} from '~/test/fakeApi';
import { holdCalls } from '~/test/holdCalls';
import { renderApp } from '~/test/renderApp';
import { setViewportWidth } from '~/test/viewport';

// Friday 2 October 2026. Only Date is faked.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-02T09:00:00'));
});
afterEach(() => vi.useRealTimers());

const savings = (fields: Partial<FakeAccount> & { id: string; name: string }): FakeAccount => ({
  kind: 'SAVINGS',
  balance: 1000,
  counts: false,
  interest: null,
  purpose: null,
  balanceUpdatedAt: apiDate('2026-09-30'),
  ...fields
});

// The current account's £1,000, a Cash ISA last updated five weeks ago, and a bills pot
const budget = (): FakeBudget =>
  freshBudget({
    currentAccount: { balanceUpdatedAt: apiDate('2026-10-02') },
    accounts: [
      savings({
        id: 'isa',
        name: 'Cash ISA',
        balance: 8650,
        interest: { rate: 4.5, frequency: null, day: null, nextDate: null },
        balanceUpdatedAt: apiDate('2026-08-28')
      }),
      savings({ id: 'pot', name: 'Bills pot', balance: 1240, purpose: 'For yearly bills' })
    ]
  });

const renderAccounts = (data = budget()) => renderApp({ route: '/accounts', budget: data });

describe('accounts', () => {
  it('shows everything you have, what counts in free to spend, and each account', async () => {
    renderAccounts();

    const hero = await screen.findByRole('region', { name: 'Key figures' });
    // £1,000 + £8,650 + £1,240
    expect(hero).toHaveTextContent('Everything you have£10,890.003 accounts');
    expect(hero).toHaveTextContent('Spending£1,000.001 account');
    expect(hero).toHaveTextContent('Savings£9,890.002 accounts');
    expect(hero).toHaveTextContent('Counted in free to spend£1,000.00');

    const savingsGroup = screen.getByRole('region', { name: 'Savings' });
    expect(within(savingsGroup).getByText('4.5%')).toBeInTheDocument();
    expect(within(savingsGroup).getByText('For yearly bills')).toBeInTheDocument();
    expect(within(savingsGroup).getAllByText('Updated 5 weeks ago')).not.toHaveLength(0);
    const spending = screen.getByRole('region', { name: 'Spending' });
    expect(within(spending).getByText('Always counts')).toBeInTheDocument();
    expect(within(spending).queryByRole('switch')).not.toBeInTheDocument();
  });

  it('counts savings in free to spend with its switch', async () => {
    const { user, api } = renderAccounts();

    await user.click(
      await screen.findByRole('switch', { name: 'Count Cash ISA in free to spend' })
    );

    expect(await screen.findByText('Cash ISA now counts in free to spend')).toBeInTheDocument();
    expect(api.callsTo('UpdateAccount')).toEqual([{ id: 'isa', input: { counts: true } }]);
    expect(screen.getByRole('region', { name: 'Key figures' })).toHaveTextContent(
      'Counted in free to spend£9,650.00'
    );
  });

  it('edits an account in a dialog, its balance first', async () => {
    const { user, api } = renderAccounts();

    // Its name opens its view; Edit account opens the full form
    await user.click(await screen.findByRole('button', { name: 'Cash ISA' }));
    const view = await screen.findByRole('dialog', { name: 'Cash ISA' });
    await user.click(within(view).getByRole('button', { name: 'Edit account' }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit Cash ISA' });
    const balance = within(dialog).getByLabelText('Balance now');
    expect(balance).toHaveFocus();
    expect(dialog).toHaveTextContent('Updated 5 weeks ago');

    await user.clear(balance);
    await user.type(balance, '8,900');
    // What it's for is under More options, which says it's not set yet
    const more = within(dialog).getByRole('button', { name: /More options/ });
    expect(more).toHaveTextContent('What it’s for · savings · kept out of free to spend');
    await user.click(more);
    await user.type(within(dialog).getByLabelText('What it’s for'), 'Rainy day');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Cash ISA saved')).toBeInTheDocument();
    expect(api.callsTo('UpdateAccount')).toEqual([
      {
        id: 'isa',
        input: {
          name: 'Cash ISA',
          balance: 8900,
          counts: false,
          purpose: 'Rainy day'
        }
      }
    ]);
  });

  it('edits an overdrawn account, keeping its balance below £0', async () => {
    onIPhone();
    const { user, api } = renderAccounts(
      freshBudget({
        bankBalance: -50,
        currentAccount: { balanceUpdatedAt: apiDate('2026-10-02') },
        accounts: []
      })
    );

    await user.click(await screen.findByRole('button', { name: 'Current account' }));
    const view = await screen.findByRole('dialog', { name: 'Current account' });
    await user.click(within(view).getByRole('button', { name: 'Edit account' }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit Current account' });
    expect(within(dialog).getByLabelText('Balance now')).toHaveValue('-50.00');
    expect(within(dialog).getByRole('button', { name: 'Overdrawn' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    const name = within(dialog).getByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Main account');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Main account saved')).toBeInTheDocument();
    expect(api.callsTo('UpdateAccount')).toEqual([
      {
        id: CURRENT_ACCOUNT_ID,
        input: expect.objectContaining({ name: 'Main account', balance: -50 })
      }
    ]);
  });

  it('takes an overdraft from the ± on an iPhone keypad with no minus, or typed with either minus', async () => {
    onIPhone();
    const { user, api } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'Bills pot' }));
    const view = await screen.findByRole('dialog', { name: 'Bills pot' });
    await user.click(within(view).getByRole('button', { name: 'Edit account' }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit Bills pot' });
    const balance = within(dialog).getByLabelText('Balance now');
    await user.clear(balance);
    await user.type(balance, '−20');
    expect(within(dialog).getByRole('button', { name: 'Overdrawn' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await user.clear(balance);
    await user.type(balance, '75.50');
    await user.click(within(dialog).getByRole('button', { name: 'Overdrawn' }));
    expect(balance).toHaveValue('-75.50');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Bills pot saved')).toBeInTheDocument();
    expect(api.callsTo('UpdateAccount')).toEqual([
      { id: 'pot', input: expect.objectContaining({ balance: -75.5 }) }
    ]);
  });

  it('only edits the current account’s name and balance, and never deletes it', async () => {
    const { user } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'Current account' }));
    const view = await screen.findByRole('dialog', { name: 'Current account' });
    await user.click(within(view).getByRole('button', { name: 'Edit account' }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit Current account' });
    expect(within(dialog).queryByLabelText('Rate (AER)')).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('switch')).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('adds a savings account, kept out of free to spend', async () => {
    const { user, api } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'Add account' }));
    // First, what kind of account it is
    await user.click(
      within(await screen.findByRole('dialog', { name: 'Add account' })).getByRole('button', {
        name: /Savings account/
      })
    );
    const dialog = await screen.findByRole('dialog', { name: 'Add savings account' });
    expect(within(dialog).queryByRole('radio', { name: 'Spending' })).not.toBeInTheDocument();
    // Asks for what's missing rather than sending it
    await user.click(within(dialog).getByRole('button', { name: 'Add account' }));
    expect(within(dialog).getByText('Give it a name')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Balance now'), '4200');
    await user.type(within(dialog).getByLabelText('Name'), 'Easy access');
    await user.type(within(dialog).getByLabelText('Rate (AER)'), '4.1');
    await user.click(within(dialog).getByRole('button', { name: 'Add account' }));

    expect(await screen.findByText('Easy access added')).toBeInTheDocument();
    expect(api.callsTo('CreateAccount')).toEqual([
      {
        input: {
          budgetId: 'budget-1',
          kind: 'SAVINGS',
          name: 'Easy access',
          balance: 4200,
          counts: false,
          interest: { rate: 4.1, frequency: null },
          purpose: null
        }
      }
    ]);
    expect(await screen.findByRole('button', { name: 'Easy access' })).toBeInTheDocument();
  });

  it('asks before deleting a savings account', async () => {
    const { user, api } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'More actions for Bills pot' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete Bills pot?' });
    expect(dialog).toHaveTextContent(
      'The app stops tracking its £1,240.00, so it no longer counts towards what you have.'
    );
    expect(dialog).toHaveTextContent('This can’t be undone.');
    // Nothing goes out of or into it
    expect(dialog).not.toHaveTextContent('where you get paid');

    await user.click(within(dialog).getByRole('button', { name: 'Delete account' }));

    expect(await screen.findByText('Bills pot deleted')).toBeInTheDocument();
    expect(api.callsTo('DeleteAccount')).toEqual([{ id: 'pot' }]);
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Bills pot' })).not.toBeInTheDocument()
    );
  });

  it('suggests adding savings when there are none, and leaves out Owed without debts', async () => {
    renderAccounts(freshBudget({ recurringPayments: [] }));

    const savingsGroup = await screen.findByRole('region', { name: 'Savings' });
    expect(savingsGroup).toHaveTextContent('No savings yet.');
    expect(screen.queryByRole('region', { name: 'Owed' })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Key figures' })).not.toHaveTextContent(
      'After debts'
    );
  });

  it('says when the only account to spend from goes below £0, with no view to switch to', async () => {
    const data = budget();
    data.recurringPayments[0].amount = 1250;
    renderAccounts(data);

    const group = await screen.findByRole('region', { name: 'Spending' });
    expect(within(group).getByText(/^Goes below £0 on/)).toHaveTextContent(
      'Goes below £0 on Wed 28 Oct'
    );
    expect(screen.queryByRole('radio', { name: 'Before payday' })).not.toBeInTheDocument();
  });

  it('shows its shape while loading, and can try again after an error', async () => {
    const { api, release } = holdCalls(createFakeApi({ budget: budget() }), 'Budget');
    api.failNext('Budget', { code: 'INTERNAL_SERVER_ERROR' });
    const { user } = renderApp({ route: '/accounts', api });

    expect(await screen.findByText('Loading your budget')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Accounts' })).toHaveAttribute('aria-busy', 'true');
    release();
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    release();
    expect(await screen.findByRole('region', { name: 'Key figures' })).toHaveTextContent(
      '£10,890.00'
    );
  });

  it('works with one account and nothing else', async () => {
    renderAccounts(
      freshBudget({ monthlyIncome: 0, recurringPayments: [], oneOffPayments: [], accounts: [] })
    );

    const figures = await screen.findByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('Everything you have£1,000.001 account');
    expect(figures).toHaveTextContent('Savings£0.00None yet');
    expect(
      within(screen.getByRole('region', { name: 'Savings' })).getByRole('button', {
        name: 'Add savings account'
      })
    ).toBeInTheDocument();
    expect(screen.queryByText(/Goes below £0/)).not.toBeInTheDocument();
  });
});

describe('accounts on mobile', () => {
  beforeEach(() => setViewportWidth(390));
  afterEach(() => setViewportWidth(1440));

  it('shows what counts, flags an old balance on its row, and opens it to update', async () => {
    const { user } = renderAccounts();

    const counted = await screen.findByRole('region', { name: 'Key figures' });
    expect(counted).toHaveTextContent('Counted in free to spend£1,000.00');
    const isa = screen.getByRole('button', { name: /^Cash ISA/ });
    // The Savings heading says what it is, so its subtitle starts with the rate
    expect(isa).toHaveTextContent('4.5%');
    expect(isa).not.toHaveTextContent('Savings');
    expect(isa).toHaveTextContent('Updated 5 weeks ago');
    expect(isa).toHaveTextContent('Kept out');
    await user.click(isa);

    // Its view, then Update balance
    const sheet = await screen.findByRole('dialog', { name: 'Cash ISA' });
    expect(sheet).toHaveTextContent('£8,650.00');
    await user.click(within(sheet).getByRole('button', { name: /Update balance/ }));
    const update = await screen.findByRole('dialog', { name: 'Update balance' });
    expect(within(update).getByLabelText('Balance now')).toHaveValue('8,650.00');
  });

  it('shows what each savings account is for under its name', async () => {
    renderAccounts();

    const row = await screen.findByRole('button', { name: /^Bills pot/ });
    expect(row).toHaveTextContent('For yearly bills');
    expect(screen.getByRole('button', { name: /^Current account/ })).toBeInTheDocument();
    expect(CURRENT_ACCOUNT_ID).toBe('account-current');
  });
});

describe('several accounts to spend from', () => {
  const loan: FakeBudget['recurringPayments'][number] = {
    ...DEFAULT_BUDGET.recurringPayments[0],
    id: 'loan',
    name: 'Car loan',
    amount: 100,
    debt: { balance: 3000, startingBalance: 5000, apr: 0, balanceUpdatedAt: null }
  };

  const spending = (fields: Partial<FakeAccount> & { id: string; name: string }): FakeAccount => ({
    ...savings(fields),
    kind: 'SPENDING',
    counts: true,
    ...fields
  });

  // Joint bills alongside the current account, with energy going out of it and the mortgage not
  // saying which account it uses, as saved before payments always said. A holiday account would go
  // below £0 before payday.
  const several = (): FakeBudget => ({
    ...budget(),
    accounts: [
      spending({
        id: 'joint',
        name: 'Joint bills',
        balance: 2105,
        purpose: 'Shared household bills'
      }),
      spending({ id: 'holiday', name: 'Holiday spending', balance: 180 }),
      ...budget().accounts!
    ],
    recurringPayments: [
      ...DEFAULT_BUDGET.recurringPayments,
      {
        id: 'energy',
        name: 'Energy',
        amount: 120,
        category: 'BILLS',
        frequency: 'MONTHLY',
        type: 'EXPENSE',
        firstPaymentDate: apiDate('2026-01-09'),
        lastPaymentDate: null,
        thisCycle: [],
        renewalDate: null,
        account: 'joint'
      }
    ],
    oneOffPayments: [
      {
        id: 'hotel',
        name: 'Hotel deposit',
        amount: 220,
        dueDate: apiDate('2026-10-23'),
        type: 'EXPENSE',
        category: 'HOLIDAYS',
        account: 'holiday'
      }
    ]
  });

  it('opens each view with four cards, and keeps every action in each list', async () => {
    const { user } = renderAccounts({
      ...several(),
      recurringPayments: [...several().recurringPayments, loan]
    });

    const titles = () =>
      within(screen.getByRole('region', { name: 'Key figures' }))
        .getAllByRole('heading', { level: 2 })
        .map(heading => heading.textContent);
    const actionsIn = async (list: string) => {
      const menus = within(screen.getByRole('region', { name: list })).getAllByRole('button', {
        name: /^More actions for/
      });
      await user.click(menus.at(-1)!);
      const items = screen.getAllByRole('menuitem').map(item => item.textContent);
      await user.keyboard('{Escape}');
      return items;
    };

    await screen.findByRole('region', { name: 'Key figures' });
    expect(titles()).toEqual([
      'Everything you have',
      'Spending',
      'Savings',
      'Counted in free to spend'
    ]);
    expect(screen.getByRole('region', { name: 'Key figures' }).children[0]).toHaveClass(
      'bg-hero-bg'
    );
    expect(await actionsIn('Spending')).toEqual([
      'Edit',
      'Update balance',
      'Make where you get paid',
      'Keep out of free to spend',
      'Delete'
    ]);
    expect(await actionsIn('Savings')).toEqual([
      'Edit',
      'Update balance',
      'Interest',
      'Count in free to spend',
      'See balance changes',
      'Delete'
    ]);
    const owed = screen.getByRole('region', { name: 'Owed' });
    expect(within(owed).getByRole('link', { name: 'Open Debts' })).toHaveAttribute(
      'href',
      '/debts'
    );
    expect(within(owed).getByRole('link', { name: /Car loan/ })).toHaveTextContent(
      '1 debtCar loan−£3,000.00'
    );

    await user.click(screen.getByRole('radio', { name: 'Before payday' }));
    expect(titles()).toEqual(['Left at payday', 'Balance now', 'Goes out', 'On payday']);
  });

  it('takes debts off everything you have, and keeps the minus when it all adds up below £0', async () => {
    const data = several();
    data.bankBalance = -120000.5;
    data.accounts = data.accounts!.map(account => ({ ...account, balance: -10 }));
    data.recurringPayments.push(loan);
    const { user } = renderAccounts(data);

    // −£120,000.50 and four accounts at −£10, less the £3,000 loan
    const figures = await screen.findByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent(
      'Everything you haveAfter debts−£123,040.505 accounts, after £3,000.00 you owe'
    );
    expect(figures).toHaveTextContent('Spending−£120,020.503 accounts');
    expect(figures).toHaveTextContent('Savings−£20.002 accounts');
    expect(figures).toHaveTextContent('Counted in free to spend−£120,020.50');
    // Already there, which their balances say in red
    expect(screen.queryByText(/Goes below £0/)).not.toBeInTheDocument();

    act(() => setViewportWidth(375));
    onTestFinished(() => setViewportWidth(1440));
    const phone = screen.getByRole('region', { name: 'Key figures' });
    expect(phone).toHaveTextContent('Everything you haveAfter debts−£123,040.50');
    expect(phone).toHaveTextContent('Spending−£120,020.50Savings−£20.00');

    await user.click(
      within(screen.getByRole('region', { name: 'Accounts' })).getByRole('radio', {
        name: 'Before payday'
      })
    );
    expect(screen.getAllByText(/^Already below £0/).length).toBeGreaterThanOrEqual(3);
  });

  it('counts the same as the dashboard’s bank balance, with one kept out and savings counted', async () => {
    const data = several();
    data.accounts = data.accounts!.map(account => ({
      ...account,
      counts: account.id === 'joint' ? false : account.id === 'pot' ? true : account.counts
    }));
    const api = createFakeApi({ budget: data });
    const { user, unmount } = renderApp({ route: '/accounts', api });

    // £1,000 + £180 + £1,240
    expect(await screen.findByRole('region', { name: 'Key figures' })).toHaveTextContent(
      'Counted in free to spend£2,420.00'
    );
    // Before payday is about the accounts to spend from that count: £1,180, less £750 and £220
    await user.click(screen.getByRole('radio', { name: 'Before payday' }));
    const figures = screen.getByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('Left at payday28 days£210.00Across 2 spending accounts');
    expect(figures).toHaveTextContent('Balance now£1,180.00');
    // Listed all the same, saying why it isn't in them
    expect(screen.getByRole('button', { name: /Joint bills/ })).toHaveTextContent('Kept out');
    expect(screen.getAllByText('Kept out')).toHaveLength(1);
    unmount();

    renderApp({ route: '/dashboard', api });
    expect(await screen.findByRole('article', { name: 'Free to spend' })).toHaveTextContent(
      '£2,420.00'
    );
  });

  it('lists money moving on payday in both its accounts, outside the figures', async () => {
    const data = several();
    const onPayday = (id: string, { paysInto, amount }: { paysInto: string; amount: number }) => ({
      ...data.recurringPayments.at(-1)!,
      id,
      name: id,
      amount,
      firstPaymentDate: apiDate('2026-01-30'),
      account: CURRENT_ACCOUNT_ID,
      paysInto
    });
    data.recurringPayments = [
      onPayday('Joint top-up', { paysInto: 'joint', amount: 300 }),
      onPayday('Saving', { paysInto: 'pot', amount: 75 })
    ];
    data.oneOffPayments = [];
    const { user } = renderAccounts(data);
    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    const figures = screen.getByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('£3,285.00Across 3 spending accounts');
    expect(figures).toHaveTextContent('Goes out£0.00');
    expect(screen.queryByRole('region', { name: 'On payday' })).not.toBeInTheDocument();

    // With the keyboard
    const current = screen.getByRole('button', { name: /^C?Current account/ });
    current.focus();
    await user.keyboard('{Enter}');
    const from = screen.getByRole('region', { name: 'Current account before payday' });
    expect(from).toHaveTextContent('To Joint bills£300.00Next cycle');
    expect(from).toHaveTextContent('To Bills pot£75.00Next cycle');
    await user.click(screen.getByRole('button', { name: /^J?Joint bills/ }));
    expect(screen.getByRole('region', { name: 'Joint bills before payday' })).toHaveTextContent(
      'From Current account+£300.00Next cycle'
    );
    const pots = screen.getByRole('region', { name: 'Savings' });
    expect(pots).toHaveTextContent(
      'Bills potSaving from Current account on payday (+£75.00), next cycle£1,240.00'
    );
    expect(pots).toHaveTextContent('£9,890.00 at payday');
  });

  it('says so with no pay set, and leaves Savings out of Before payday without any', async () => {
    const data = several();
    const { user } = renderAccounts({
      ...data,
      monthlyIncome: 0,
      recurringPayments: [],
      oneOffPayments: [],
      accounts: data.accounts!.filter(account => account.kind === 'SPENDING')
    });
    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    expect(screen.getByRole('region', { name: 'Key figures' })).toHaveTextContent(
      'Goes out£0.00Before Fri 30 OctOn payday£0.00No pay set'
    );
    expect(screen.getAllByText('Nothing goes out before payday')).toHaveLength(3);
    expect(screen.queryByRole('region', { name: 'Savings' })).not.toBeInTheDocument();
  });

  it('drops the switch once there’s only one left to spend from', async () => {
    const data = several();
    data.accounts = data.accounts!.filter(account => account.id !== 'holiday');
    data.oneOffPayments = [];
    const { user } = renderAccounts(data);
    expect(await screen.findByRole('radio', { name: 'Before payday' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'More actions for Joint bills' }));
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete Joint bills?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete account' }));

    await waitFor(() =>
      expect(screen.queryByRole('radio', { name: 'Before payday' })).not.toBeInTheDocument()
    );
    expect(screen.getByRole('region', { name: 'Key figures' })).toHaveTextContent(
      'Everything you have'
    );
  });

  it('tags where you get paid', async () => {
    renderAccounts(several());

    const spendingGroup = await screen.findByRole('region', { name: 'Spending' });
    expect(within(spendingGroup).getByText('Where you get paid')).toBeInTheDocument();
    expect(within(spendingGroup).getByText('Shared household bills')).toBeInTheDocument();
    // Payments always say their account now, so nothing asks about ones that don't
    expect(
      screen.queryByRole('region', { name: 'Payments without an account' })
    ).not.toBeInTheDocument();
  });

  it('says in Balances when an account will go below £0, on the date Before payday gives', async () => {
    const { user } = renderAccounts(several());

    const group = await screen.findByRole('region', { name: 'Spending' });
    expect(within(group).getAllByText(/Goes below £0/)).toHaveLength(1);
    expect(within(group).getByText('Goes below £0 on Fri 23 Oct')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Before payday' }));
    expect(screen.getByRole('button', { name: /Holiday spending/ })).toHaveTextContent(
      'Goes below £0 on Fri 23 Oct (−£40.00)'
    );
  });

  it('doesn’t say an account will go below £0 when its balance already is', async () => {
    const data = several();
    data.accounts = data.accounts!.map(account =>
      account.id === 'holiday' ? { ...account, balance: -5 } : account
    );
    renderAccounts(data);

    const group = await screen.findByRole('region', { name: 'Spending' });
    expect(within(group).getByText('−£5.00')).toBeInTheDocument();
    expect(within(group).queryByText(/Goes below £0/)).not.toBeInTheDocument();
  });

  it('shows the days to payday, what goes out and the pay that follows', async () => {
    const { user } = renderAccounts(several());
    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    const figures = screen.getByRole('region', { name: 'Key figures' });
    expect(figures).toHaveTextContent('Across 3 spending accounts, by Fri 30 Oct');
    expect(figures).toHaveTextContent('Balance now£3,285.00');
    expect(figures).toHaveTextContent('Goes out£1,090.00Before Fri 30 Oct');
    expect(figures).toHaveTextContent('On payday+£2,500.00Pay into Current account');
  });

  it('shares the figures in one card on a phone, with the switch above them', async () => {
    setViewportWidth(390);
    onTestFinished(() => setViewportWidth(1440));
    const { user } = renderAccounts(several());

    await screen.findByRole('region', { name: 'Key figures' });
    // The header has a switch too, which a phone hides
    const page = within(screen.getByRole('region', { name: 'Accounts' }));
    await user.click(page.getByRole('radio', { name: 'Before payday' }));
    expect(screen.getByRole('region', { name: 'Key figures' })).toHaveTextContent(
      'Balance now£3,285.00Goes out−£1,090.00On payday+£2,500.00'
    );
    await user.click(page.getByRole('radio', { name: 'Balances' }));
    expect(screen.getByText('Goes below £0 on Fri 23 Oct')).toBeInTheDocument();
  });

  it('shows what each account has left by payday, opening one that would go below £0', async () => {
    const { user } = renderAccounts(several());

    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    // £1,000 + £2,105 + £180, less the mortgage, energy and the hotel deposit
    expect(screen.getByRole('region', { name: 'Key figures' })).toHaveTextContent(
      'Left at payday28 days£2,195.00'
    );
    const holiday = screen.getByRole('button', { name: /Holiday spending/ });
    expect(holiday).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('region', { name: 'Holiday spending before payday' })
    ).toHaveTextContent('Goes below £0 on Fri 23 Oct (−£40.00). Move money in before then.');
    const joint = screen.getByRole('button', { name: /Joint bills/ });
    expect(joint).toHaveAttribute('aria-expanded', 'false');
    await user.click(joint);
    expect(screen.getByRole('region', { name: 'Joint bills before payday' })).toHaveTextContent(
      'Energy'
    );
  });

  it('says the first day an account goes below £0, and how low it gets after that', async () => {
    const data = several();
    const hotel = data.oneOffPayments[0];
    const { user } = renderAccounts({
      ...data,
      oneOffPayments: [
        { ...hotel, dueDate: apiDate('2026-10-05') },
        { ...hotel, id: 'taxi', name: 'Taxi', amount: 50, dueDate: apiDate('2026-10-20') }
      ]
    });

    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    const text = 'Goes below £0 on Mon 5 Oct, down to −£90.00 on Tue 20 Oct';
    expect(screen.getByRole('button', { name: /Holiday spending/ })).toHaveTextContent(text);
    expect(
      screen.getByRole('region', { name: 'Holiday spending before payday' })
    ).toHaveTextContent(`${text}. Move money in before Mon 5 Oct.`);
  });

  it('says to move money in today when an account goes below £0 today', async () => {
    const data = several();
    const { user } = renderAccounts({
      ...data,
      oneOffPayments: [{ ...data.oneOffPayments[0], dueDate: apiDate('2026-10-02') }]
    });

    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    expect(
      screen.getByRole('region', { name: 'Holiday spending before payday' })
    ).toHaveTextContent('Goes below £0 on Fri 2 Oct (−£40.00). Move money in today.');
  });

  it('shows money coming in as part of an account’s sum, and leaves it out when there’s none', async () => {
    const data = several();
    const topUp: FakeBudget = {
      ...data,
      recurringPayments: [
        ...data.recurringPayments,
        {
          ...data.recurringPayments.at(-1)!,
          id: 'top-up',
          name: 'Joint bills top-up',
          amount: 600,
          // Before energy on the 9th
          firstPaymentDate: apiDate('2026-01-05'),
          account: CURRENT_ACCOUNT_ID,
          paysInto: 'joint'
        }
      ]
    };
    const { user } = renderAccounts(topUp);

    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    expect(screen.getByRole('button', { name: /Joint bills.*Balance/ })).toHaveTextContent(
      'Balance£2,105.00+Comes in£600.00−Goes out£120.00=Left at payday£2,585.00'
    );
    // The top-up comes before energy goes out, so it's never lower than it is now
    expect(screen.getByRole('button', { name: /Joint bills.*Balance/ })).toHaveTextContent(
      'Lowest point £2,105.00 today'
    );
    expect(screen.getByRole('button', { name: /Holiday spending/ })).not.toHaveTextContent(
      'Comes in'
    );

    // And in the boxes a phone shows
    act(() => setViewportWidth(390));
    expect(screen.getByRole('button', { name: /Joint bills.*Balance/ })).toHaveTextContent(
      'Balance£2,105.00+ Comes in£600.00− Goes out£120.00= Left£2,585.00'
    );
    act(() => setViewportWidth(1440));
  });

  it('counts money coming in on the card’s sum, but not money moving between its accounts', async () => {
    const data = several();
    const { user } = renderAccounts({
      ...data,
      recurringPayments: [
        ...data.recurringPayments,
        {
          ...data.recurringPayments.at(-1)!,
          id: 'top-up',
          name: 'Joint bills top-up',
          amount: 600,
          account: CURRENT_ACCOUNT_ID,
          paysInto: 'joint'
        }
      ],
      // More than everything going out
      oneOffPayments: [
        ...data.oneOffPayments,
        {
          id: 'bonus',
          name: 'Bonus',
          amount: 5000,
          dueDate: apiDate('2026-10-20'),
          type: 'INCOME',
          category: 'GENERAL',
          account: 'holiday'
        }
      ]
    });

    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    // £7,195.00 is the £2,195.00 left without the bonus, and the £600 changes nothing
    expect(screen.getByRole('region', { name: 'Key figures' })).toHaveTextContent(
      /£7,195\.00.*Balance now£3,285\.00Plus £5,000\.00 coming inGoes out£1,090\.00/
    );
  });

  it('opens a payment from an account’s list, to edit it from there', async () => {
    const { user } = renderAccounts(several());

    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));
    const holiday = screen.getByRole('region', { name: 'Holiday spending before payday' });
    await user.click(within(holiday).getByRole('button', { name: /Hotel deposit/ }));

    const sheet = await screen.findByRole('dialog', { name: 'Hotel deposit' });
    await user.click(within(sheet).getByRole('button', { name: 'Edit payment' }));
    const form = await screen.findByRole('dialog', { name: /^Edit / });
    expect(within(form).getByLabelText('Name')).toHaveValue('Hotel deposit');
  });

  it('leaves an account with nothing going out as a plain row, with nothing to open', async () => {
    // The hotel deposit's gone, so nothing comes out of the holiday account before payday
    const { user } = renderAccounts({ ...several(), oneOffPayments: [] });

    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    const list = await screen.findByRole('region', { name: 'Spending' });
    expect(within(list).getByText('Holiday spending')).toBeInTheDocument();
    expect(within(list).getByText('Nothing goes out before payday')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Holiday spending/ })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Holiday spending before payday' })
    ).not.toBeInTheDocument();
    // An account with payments still opens
    expect(screen.getByRole('button', { name: /Joint bills/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('says an account is already below £0, with nothing going out', async () => {
    const data = { ...several(), oneOffPayments: [] };
    data.accounts = data.accounts!.map(account =>
      account.id === 'holiday' ? { ...account, balance: -40 } : account
    );
    const { user } = renderAccounts(data);

    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    const list = await screen.findByRole('region', { name: 'Spending' });
    expect(within(list).getByText('Already below £0 (−£40.00)')).toBeInTheDocument();
    expect(within(list).queryByText('Nothing goes out before payday')).not.toBeInTheDocument();
  });

  it('warns when an account is already below £0 and more goes out', async () => {
    const data = several();
    data.accounts = data.accounts!.map(account =>
      account.id === 'holiday' ? { ...account, balance: -40 } : account
    );
    const { user } = renderAccounts(data);

    await user.click(await screen.findByRole('radio', { name: 'Before payday' }));

    const holiday = await screen.findByRole('button', { name: /Holiday spending/ });
    expect(holiday).toHaveTextContent('Already below £0, down to −£260.00 on Fri 23 Oct');
    expect(holiday).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('region', { name: 'Holiday spending before payday' })
    ).toHaveTextContent(
      'Already below £0 (−£40.00). Move money in to cover it before Fri 23 Oct, when it goes down to −£260.00.'
    );
  });

  it('keeps a spending account out of free to spend, but not where you get paid', async () => {
    const { user, api } = renderAccounts(several());

    const spendingGroup = await screen.findByRole('region', { name: 'Spending' });
    expect(within(spendingGroup).getByText('Always counts')).toBeInTheDocument();
    expect(
      within(spendingGroup).queryByRole('switch', {
        name: 'Count Current account in free to spend'
      })
    ).not.toBeInTheDocument();
    await user.click(
      within(spendingGroup).getByRole('switch', { name: 'Count Holiday spending in free to spend' })
    );

    expect(
      await screen.findByText('Holiday spending is kept out of free to spend')
    ).toBeInTheDocument();
    expect(api.callsTo('UpdateAccount')).toEqual([{ id: 'holiday', input: { counts: false } }]);
    // £1,000 + £2,105
    expect(screen.getByRole('region', { name: 'Key figures' })).toHaveTextContent(
      'Counted in free to spend£3,105.00'
    );
  });

  it('says where pay goes now on the tile to move it', async () => {
    const { user } = renderAccounts(several());

    await user.click(await screen.findByRole('button', { name: 'Joint bills' }));
    const view = await screen.findByRole('dialog', { name: 'Joint bills' });
    expect(
      within(view).getByRole('button', {
        name: 'Make where you get paid, currently Current account'
      })
    ).toBeInTheDocument();
  });

  it('moves where you get paid from an account’s menu', async () => {
    const { user, api } = renderAccounts(several());

    await user.click(await screen.findByRole('button', { name: 'More actions for Joint bills' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Make where you get paid' }));
    const dialog = await screen.findByRole('dialog', { name: 'Where you get paid' });
    expect(dialog).toHaveTextContent(
      /Your pay goes into Joint bills from \w{3} \d{1,2} \w{3}\. Current account stops being where you get paid/
    );
    // Opened from the menu, so there's no way back to a view
    expect(within(dialog).queryByRole('button', { name: /^Back to/ })).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Move my pay here' }));

    expect(await screen.findByText('Your pay goes into Joint bills now')).toBeInTheDocument();
    expect(api.callsTo('UpdateAccount')).toEqual([
      {
        id: 'joint',
        input: expect.objectContaining({ paidInto: true, counts: true })
      }
    ]);
  });

  it('says which account each payment comes out of, moving several at once', async () => {
    const { user, api } = renderAccounts(several());

    await screen.findByRole('region', { name: 'Spending' });
    act(() => useSetupAccountsStore.getState().openSetup());
    const dialog = await screen.findByRole('dialog', { name: 'Set up your accounts' });
    expect(within(dialog).getByRole('radio', { name: /Current account/ })).toBeChecked();
    await user.click(within(dialog).getByRole('checkbox', { name: 'Select Mortgage' }));
    expect(dialog).toHaveTextContent(
      '1 from Current account · 1 from Joint bills · 0 from Holiday spending'
    );
    // Three accounts to spend from, so the bar picks where they go: the first one they're not on
    expect(
      within(dialog).getByRole('combobox', { name: 'Account to move them to' })
    ).toHaveTextContent('Joint bills');
    await user.click(within(dialog).getByRole('button', { name: 'Move 1' }));
    expect(dialog).toHaveTextContent('0 from Current account · 2 from Joint bills');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Accounts set up')).toBeInTheDocument();
    expect(api.callsTo('AssignPaymentAccounts')).toEqual([
      {
        input: {
          budgetId: 'budget-1',
          payments: [
            { recurringPaymentId: 'recurring-1', accountId: 'joint' },
            { recurringPaymentId: 'energy', accountId: 'joint' }
          ]
        }
      }
    ]);
  });

  it('moves a deleted account’s payments to where you get paid, and says so', async () => {
    const { user, api } = renderAccounts(several());

    await user.click(await screen.findByRole('button', { name: 'More actions for Joint bills' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete Joint bills?' });
    expect(dialog).toHaveTextContent(
      'The app stops tracking its £2,105.00, so it no longer counts towards what you have or free to spend.'
    );
    // A count, not every name, as an account can have lots
    expect(dialog).toHaveTextContent(
      'Its payment will come out of Current account instead, where you get paid. You can move it on Recurring.'
    );
    await user.click(within(dialog).getByRole('button', { name: 'Delete account' }));

    expect(await screen.findByText('Joint bills deleted')).toBeInTheDocument();
    expect(api.db.budget?.recurringPayments.find(payment => payment.id === 'energy')?.account).toBe(
      CURRENT_ACCOUNT_ID
    );
  });

  it('asks to set up accounts once a second one to spend from is added', async () => {
    const { user, api } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'Add account' }));
    await user.click(
      within(await screen.findByRole('dialog', { name: 'Add account' })).getByRole('button', {
        name: /Spending account/
      })
    );
    const dialog = await screen.findByRole('dialog', { name: 'Add spending account' });
    await user.type(within(dialog).getByLabelText('Balance now'), '2105');
    await user.type(within(dialog).getByLabelText('Name'), 'Joint bills');
    // Spending accounts count unless switched out, and have no rate
    expect(within(dialog).getByRole('button', { name: /More options/ })).toHaveTextContent(
      'counts in free to spend'
    );
    await user.click(within(dialog).getByRole('button', { name: /More options/ }));
    expect(within(dialog).getByRole('switch', { name: 'Count in free to spend' })).toBeChecked();
    expect(within(dialog).queryByLabelText('Rate (AER)')).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Add account' }));

    const setup = await screen.findByRole('dialog', { name: 'Set up your accounts' });
    // Every payment's already on where you get paid, so keeping them there needs nothing saved
    expect(setup).toHaveTextContent(
      'They all stay on Current account unless you move them. Tick a few to move them together.'
    );
    await user.click(within(setup).getByRole('button', { name: 'Keep as is' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Set up your accounts' })).not.toBeInTheDocument()
    );
    expect(api.callsTo('AssignPaymentAccounts')).toEqual([]);
    expect(api.db.budget?.recurringPayments[0].account).toBe(CURRENT_ACCOUNT_ID);
    expect(
      screen.queryByRole('region', { name: 'Payments without an account' })
    ).not.toBeInTheDocument();
    expect(api.callsTo('CreateAccount')).toEqual([
      {
        input: {
          budgetId: 'budget-1',
          kind: 'SPENDING',
          name: 'Joint bills',
          balance: 2105,
          counts: true,
          purpose: null
        }
      }
    ]);
  });

  it('adds a spending account that pay goes into from payday', async () => {
    const { user, api } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'Add account' }));
    const chooser = await screen.findByRole('dialog', { name: 'Add account' });
    // Only an account to spend from can be where you get paid
    await user.click(within(chooser).getByRole('button', { name: /Savings account/ }));
    const savings = await screen.findByRole('dialog', { name: 'Add savings account' });
    expect(within(savings).queryByRole('switch', { name: 'Where you get paid' })).toBeNull();
    await user.click(within(savings).getByRole('button', { name: 'Back to account types' }));
    await user.click(
      within(await screen.findByRole('dialog', { name: 'Add account' })).getByRole('button', {
        name: /Spending account/
      })
    );
    const dialog = await screen.findByRole('dialog', { name: 'Add spending account' });
    await user.type(within(dialog).getByLabelText('Balance now'), '400');
    await user.type(within(dialog).getByLabelText('Name'), 'New current');
    await user.click(within(dialog).getByRole('switch', { name: 'Where you get paid' }));
    expect(dialog).toHaveTextContent(
      /Your pay goes into New current from \w{3} \d{1,2} \w{3}\. Current account stops being where you get paid\./
    );
    // Where pay lands always counts, so there's no count switch
    expect(within(dialog).getAllByRole('switch')).toHaveLength(1);
    await user.click(within(dialog).getByRole('button', { name: 'Add account' }));

    expect(await screen.findByText('New current added')).toBeInTheDocument();
    expect(api.callsTo('CreateAccount')).toEqual([
      {
        input: expect.objectContaining({
          kind: 'SPENDING',
          name: 'New current',
          paidInto: true,
          counts: true
        })
      }
    ]);
  });
});

describe("an account's view", () => {
  it('updates the balance from the view, then goes back to it', async () => {
    const { user, api } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'Cash ISA' }));
    const view = await screen.findByRole('dialog', { name: 'Cash ISA' });
    expect(view).toHaveTextContent('Savings · Updated 5 weeks ago');
    expect(within(view).getByRole('switch', { name: 'Count in free to spend' })).not.toBeChecked();
    await user.click(within(view).getByRole('button', { name: /Update balance/ }));

    const dialog = await screen.findByRole('dialog', { name: 'Update balance' });
    // Kept out of free to spend, so the bank balance doesn't move
    expect(dialog).toHaveTextContent('Cash ISA is kept out of free to spend');
    await user.click(within(dialog).getByRole('button', { name: 'Back to Cash ISA' }));
    await user.click(
      within(await screen.findByRole('dialog', { name: 'Cash ISA' })).getByRole('button', {
        name: /Update balance/
      })
    );
    const again = await screen.findByRole('dialog', { name: 'Update balance' });
    await user.clear(within(again).getByLabelText('Balance now'));
    await user.type(within(again).getByLabelText('Balance now'), '8,700');
    await user.click(within(again).getByRole('button', { name: 'Save balance' }));

    expect(await screen.findByText('Cash ISA updated')).toBeInTheDocument();
    expect(api.callsTo('UpdateAccountBalances')).toEqual([
      { input: { budgetId: 'budget-1', balances: [{ accountId: 'isa', balance: 8700 }] } }
    ]);
  });

  it('starts a payment moving money into the account', async () => {
    const { user } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'Cash ISA' }));
    const view = await screen.findByRole('dialog', { name: 'Cash ISA' });
    await user.click(within(view).getByRole('button', { name: 'Move money into Cash ISA' }));

    const dialog = await screen.findByRole('dialog', { name: 'Add recurring payment' });
    expect(within(dialog).getByRole('combobox', { name: 'Category' })).toHaveTextContent('Savings');
    expect(within(dialog).getByRole('radio', { name: 'Move money' })).toBeChecked();
    expect(within(dialog).getByRole('combobox', { name: 'Into' })).toHaveTextContent('Cash ISA');
  });

  it("doesn't offer moving money into where you get paid", async () => {
    const { user } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'Current account' }));
    const view = await screen.findByRole('dialog', { name: 'Current account' });
    expect(view).toHaveTextContent('Where you get paid, so it always counts');
    expect(within(view).queryByRole('button', { name: /Move money into/ })).not.toBeInTheDocument();
  });
});

// The Cash ISA's year: interest, money moved in, a balance typed in
const withIsaHistory = (): FakeBudget => {
  const data = budget();
  const change = (
    kind: 'INTEREST' | 'MOVE_IN' | 'BALANCE_SET' | 'OPENING',
    {
      iso,
      amount,
      balanceAfter,
      name = null
    }: { iso: string; amount: number; balanceAfter: number; name?: string | null }
  ) => ({ id: `${kind}-${iso}`, kind, date: apiDate(iso), change: amount, balanceAfter, name });
  return {
    ...data,
    accounts: (data.accounts ?? []).map(account =>
      account.id === 'isa'
        ? {
            ...account,
            history: [
              change('INTEREST', { iso: '2026-09-03', amount: 31.3, balanceAfter: 8650 }),
              change('MOVE_IN', {
                iso: '2026-08-25',
                amount: 250,
                balanceAfter: 8618.7,
                name: 'Current account'
              }),
              change('BALANCE_SET', { iso: '2026-08-28', amount: -4.12, balanceAfter: 8368.7 }),
              change('OPENING', { iso: '2026-01-01', amount: 8372.82, balanceAfter: 8372.82 })
            ]
          }
        : account
    )
  };
};

describe("an account's balance changes", () => {
  it('open from a savings account’s view, with a way back to it', async () => {
    const { user } = renderAccounts(withIsaHistory());

    await user.click(await screen.findByRole('button', { name: 'Cash ISA' }));
    const view = await screen.findByRole('dialog', { name: 'Cash ISA' });
    await user.click(within(view).getByRole('button', { name: 'See balance changes' }));

    const dialog = await screen.findByRole('dialog', { name: 'Cash ISA balance changes' });
    const table = await within(dialog).findByRole('table', { name: 'Balance changes in 2026' });
    expect(dialog).toHaveTextContent('£8,650.00 now · £31.30 interest in 2026');
    expect(within(table).getByText('From Current account')).toBeInTheDocument();
    expect(within(table).getByText('Was £8,372.82')).toBeInTheDocument();
    expect(within(table).getByText('+£31.30')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Back to Cash ISA' }));
    expect(await screen.findByRole('dialog', { name: 'Cash ISA' })).toBeInTheDocument();
  });

  it('are fetched each time they open, and not while another dialog for the account is', async () => {
    const { user, api } = renderAccounts(withIsaHistory());
    const choose = async (item: string) => {
      await user.click(await screen.findByRole('button', { name: 'More actions for Cash ISA' }));
      await user.click(screen.getByRole('menuitem', { name: item }));
    };
    const close = async (name: string) => {
      const dialog = await screen.findByRole('dialog', { name });
      await user.click(within(dialog).getByRole('button', { name: 'Close' }));
      await waitFor(() => expect(dialog).not.toBeInTheDocument());
    };

    await choose('Update balance');
    await close('Update balance');
    expect(api.callsTo('AccountHistory')).toHaveLength(0);

    for (const times of [1, 2]) {
      await choose('See balance changes');
      await waitFor(() => expect(api.callsTo('AccountHistory')).toHaveLength(times));
      await close('Cash ISA balance changes');
    }
  });

  it('open from a savings account’s menu, but spending accounts don’t have them', async () => {
    const { user } = renderAccounts(withIsaHistory());

    await user.click(await screen.findByRole('button', { name: 'More actions for Cash ISA' }));
    await user.click(screen.getByRole('menuitem', { name: 'See balance changes' }));
    const dialog = await screen.findByRole('dialog', { name: 'Cash ISA balance changes' });
    // Opened from the menu, so there's no view to go back to
    expect(
      within(dialog).queryByRole('button', { name: 'Back to Cash ISA' })
    ).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());

    await user.click(await screen.findByRole('button', { name: 'Current account' }));
    const view = await screen.findByRole('dialog', { name: 'Current account' });
    expect(
      within(view).queryByRole('button', { name: 'See balance changes' })
    ).not.toBeInTheDocument();
  });

  it('says so when nothing has changed an account’s balance yet', async () => {
    // An account from before balance changes were kept, with none on record
    const data = budget();
    data.accounts = (data.accounts ?? []).map(account =>
      account.id === 'pot' ? { ...account, history: [] } : account
    );
    const { user } = renderAccounts(data);

    await user.click(await screen.findByRole('button', { name: 'More actions for Bills pot' }));
    await user.click(screen.getByRole('menuitem', { name: 'See balance changes' }));
    const dialog = await screen.findByRole('dialog', { name: 'Bills pot balance changes' });

    expect(
      await within(dialog).findByText(
        'No changes yet. Interest and money moved in or out show here as they happen.'
      )
    ).toBeInTheDocument();
    expect(within(dialog).queryByRole('table')).not.toBeInTheDocument();
  });
});

describe('savings interest', () => {
  // Easy access pays monthly on the 1st, so yesterday's hasn't been added yet; the ISA pays on the
  // 3rd, tomorrow, and has been building up since the 3rd of last month
  const withInterest = (): FakeBudget => ({
    ...budget(),
    accounts: [
      savings({
        id: 'isa',
        name: 'Cash ISA',
        balance: 8650,
        interest: {
          rate: 4.5,
          frequency: 'MONTHLY',
          day: 3,
          nextDate: apiDate('2026-10-03'),
          accrued: 0,
          accruedTo: apiDate('2026-09-03')
        },
        balanceUpdatedAt: apiDate('2026-08-28')
      }),
      savings({
        id: 'easy',
        name: 'Easy access',
        balance: 4200,
        counts: true,
        interest: { rate: 4.1, frequency: 'MONTHLY', day: 1, nextDate: apiDate('2026-10-01') }
      })
    ]
  });

  it('adds a payment that’s come, and asks to check it against the bank', async () => {
    const { user, api } = renderAccounts(withInterest());

    // Added for the user as the app opens, with a payment's share of 4.1%
    const alerts = await screen.findByRole('region', { name: 'Alerts' });
    await waitFor(() => expect(alerts).toHaveTextContent('£14.09 interest added to Easy access'));
    expect(api.callsTo('CatchUpInterest')).toEqual([{ budgetId: 'budget-1' }]);
    expect(alerts).toHaveTextContent(
      'Thu 1 Oct · balance now £4,214.09 · check it against your bank'
    );
    // The ISA's balance is old too, so there are two
    expect(alerts).toHaveTextContent('1 of 2');

    await user.click(within(alerts).getByRole('button', { name: 'Update balance' }));
    const dialog = await screen.findByRole('dialog', { name: 'Update balance' });
    await user.clear(within(dialog).getByLabelText('Balance now'));
    await user.type(within(dialog).getByLabelText('Balance now'), '4214.12');
    await user.click(within(dialog).getByRole('button', { name: 'Save balance' }));

    // Checked, so only the old balance is left
    await waitFor(() =>
      expect(screen.getByRole('region', { name: 'Alerts' })).not.toHaveTextContent('interest added')
    );
  });

  it('adds a payment that comes due while the app is left open overnight', async () => {
    vi.setSystemTime(new Date('2026-09-30T09:00:00'));
    const { api } = renderAccounts(withInterest());
    await screen.findByRole('region', { name: 'Alerts' });
    expect(api.callsTo('CatchUpInterest')).toEqual([]);

    // The easy access payment's day comes with the tab still open
    vi.setSystemTime(new Date('2026-10-01T09:00:00'));
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await waitFor(() => expect(api.callsTo('CatchUpInterest')).toEqual([{ budgetId: 'budget-1' }]));
  });

  it('puts the alert away with Later, and clears it with ×, as in Reminders', async () => {
    const { user } = renderAccounts(withInterest());

    const alerts = await screen.findByRole('region', { name: 'Alerts' });
    await waitFor(() => expect(alerts).toHaveTextContent('interest added to Easy access'));
    await user.click(within(alerts).getAllByRole('button', { name: 'Later' })[0]);
    expect(await screen.findByText('It’ll be back Mon 5 Oct')).toBeInTheDocument();
    await waitFor(() => expect(alerts).not.toHaveTextContent('interest added'));

    // The old balance is left; × clears it
    await user.click(
      within(alerts).getByRole('button', { name: 'Clear: Cash ISA balance is 5 weeks old' })
    );
    expect(await screen.findByText('Reminder cleared')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'Alerts' })).not.toBeInTheDocument()
    );
  });

  it('says what’s built up on each account, and when it’s added', async () => {
    renderAccounts(withInterest());

    // 29 days of a monthly payment's share of 4.5% on £8,650
    expect(await screen.findByText('Pending interest £30.31')).toBeInTheDocument();
  });

  it('says when interest is paid from its own small dialog', async () => {
    const { user, api } = renderAccounts();

    await user.click(await screen.findByRole('button', { name: 'Cash ISA' }));
    const view = await screen.findByRole('dialog', { name: 'Cash ISA' });
    await user.click(within(view).getByRole('button', { name: /^Interest/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Interest' });
    expect(within(dialog).getByLabelText('Rate (AER)')).toHaveValue('4.5');

    await user.click(within(dialog).getByRole('combobox', { name: 'Paid' }));
    await user.click(await screen.findByRole('option', { name: 'Monthly' }));
    await user.type(within(dialog).getByLabelText('Day of the month'), '3');
    // Left blank, it's estimated from the last payment on 3 Sep, then a day more by the 3rd
    expect(within(dialog).getByLabelText('Pending interest')).toHaveAttribute(
      'placeholder',
      '30.31'
    );
    expect(dialog).toHaveTextContent('About £31.36 on Sat 3 Oct, then about £31.79 each month.');
    // What the bank says is pending goes on top of the first one
    await user.type(within(dialog).getByLabelText('Pending interest'), '20');
    expect(dialog).toHaveTextContent('About £21.05 on Sat 3 Oct, then about £31.79 each month.');
    await user.click(within(dialog).getByRole('button', { name: 'Save interest' }));

    expect(await screen.findByText('Cash ISA saved')).toBeInTheDocument();
    expect(api.callsTo('UpdateAccount')).toEqual([
      { id: 'isa', input: { interest: { rate: 4.5, frequency: 'MONTHLY', day: 3, pending: 20 } } }
    ]);
  });
});

describe('account logos', () => {
  const LOGO = 'https://www.google.com/s2/favicons?sz=128&domain=trading212.com';

  const editIsa = async (user: ReturnType<typeof renderAccounts>['user']) => {
    await user.click(await screen.findByRole('button', { name: 'Cash ISA' }));
    const view = await screen.findByRole('dialog', { name: 'Cash ISA' });
    await user.click(within(view).getByRole('button', { name: 'Edit account' }));
    return screen.findByRole('dialog', { name: 'Edit Cash ISA' });
  };

  it('uses a website’s icon in place of the letter, set under More options', async () => {
    const { user, api } = renderAccounts();
    const dialog = await editIsa(user);
    const more = within(dialog).getByRole('button', { name: /More options/ });

    await user.click(more);
    await user.type(within(dialog).getByLabelText('Logo'), 'trading212.com');
    expect(dialog).toHaveTextContent('Using trading212.com’s icon.');
    expect(more).toHaveTextContent('logo from trading212.com');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Cash ISA saved')).toBeInTheDocument();
    expect(api.callsTo('UpdateAccount')[0].input).toMatchObject({ iconUrl: LOGO });
    expect(document.querySelector(`img[src="${LOGO}"]`)).not.toBeNull();
  });

  it('starts with the website of a saved logo, folded away, and × goes back to the letter', async () => {
    const data = budget();
    data.accounts![0].iconUrl = LOGO;
    const { user, api } = renderAccounts(data);
    const dialog = await editIsa(user);

    // A logo alone doesn't open More options
    const more = within(dialog).getByRole('button', { name: /More options/ });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    await user.click(more);
    expect(within(dialog).getByLabelText('Logo')).toHaveValue('trading212.com');
    await user.click(within(dialog).getByRole('button', { name: 'Remove the logo' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Cash ISA saved')).toBeInTheDocument();
    expect(api.callsTo('UpdateAccount')[0].input).toMatchObject({ iconUrl: null });
  });
});
