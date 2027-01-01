import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import { chooseCategory } from '~/test/chooseCategory';
import { createFakeApi, freshBudget } from '~/test/fakeApi';
import { findPageHeading } from '~/test/queries';
import { renderApp } from '~/test/renderApp';
import { resetViewport, setViewportWidth } from '~/test/viewport';

const renderSetup = () => renderApp({ route: '/setup', budget: null });

type User = ReturnType<typeof renderApp>['user'];

const cont = (user: User) => user.click(screen.getByRole('button', { name: 'Continue' }));

describe('setup', () => {
  // For the test that pins today
  afterEach(() => vi.useRealTimers());

  it('asks for take-home pay before moving on', async () => {
    const { user } = renderSetup();

    await findPageHeading('When do you get paid?');
    await cont(user);

    expect(
      screen.getByText('Enter your take-home pay. It must be more than £0.')
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Take-home pay per month')).toHaveAttribute(
      'aria-invalid',
      'true'
    );

    await user.type(screen.getByLabelText('Take-home pay per month'), '3600');
    await cont(user);

    expect(await findPageHeading('Where do you keep your money?')).toBeInTheDocument();
  });

  it('only offers the payday rules that fit how often you are paid', async () => {
    const { user } = renderSetup();

    await findPageHeading('When do you get paid?');
    const rules = () => within(screen.getByRole('radiogroup')).getAllByRole('radio');
    expect(rules()).toHaveLength(3);
    expect(screen.getByRole('radio', { name: /Set day/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Weekly' }));

    expect(rules()).toHaveLength(1);
    expect(screen.getByRole('radio', { name: /Set weekday/ })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Friday' })).toHaveAttribute('aria-pressed', 'true');
    // Weekly pay counts from a first pay date
    expect(screen.getByLabelText('Date of your next pay')).toBeInTheDocument();
  });

  it('takes an opening balance below £0, and asks for one that isn’t a number', async () => {
    const { user } = renderSetup();

    await user.type(await screen.findByLabelText('Take-home pay per month'), '3600');
    await cont(user);
    const balance = await screen.findByLabelText('Balance now');
    await cont(user);
    expect(screen.getByText('Enter your current balance, like 1,250.00')).toBeInTheDocument();

    await user.type(balance, '−120');
    await cont(user);

    expect(await findPageHeading('Add your regular payments')).toBeInTheDocument();
  });

  it('adds a regular payment from a suggestion with the payment form', async () => {
    const { user } = renderSetup();

    await user.type(await screen.findByLabelText('Take-home pay per month'), '3600');
    await cont(user);
    await user.type(await screen.findByLabelText('Balance now'), '1000');
    await cont(user);
    await user.click(await screen.findByRole('button', { name: 'Netflix' }));

    const dialog = await screen.findByRole('dialog', { name: 'Add recurring payment' });
    expect(within(dialog).getByLabelText('Name')).toHaveValue('Netflix');
    // Asks for what's missing rather than adding it
    await user.click(within(dialog).getByRole('button', { name: 'Add payment' }));
    expect(within(dialog).getByText('Enter an amount above £0')).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText('Amount'), '20');
    await user.click(within(dialog).getByRole('button', { name: 'Add payment' }));

    const row = await screen.findByRole('button', { name: 'Edit Netflix' });
    expect(row).toHaveTextContent('Monthly');
    expect(screen.getByRole('button', { name: 'Netflix' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('adds other accounts, and payments that move money into them', async () => {
    const api = createFakeApi({ budget: null });
    const { user } = renderApp({ route: '/setup', api });

    await user.type(await screen.findByLabelText('Take-home pay per month'), '3600');
    await cont(user);
    await user.clear(await screen.findByLabelText('Account name'));
    await user.type(screen.getByLabelText('Account name'), 'Everyday');
    await user.type(screen.getByLabelText('Balance now'), '7895');
    await user.click(screen.getByRole('button', { name: 'Add an account' }));
    await user.click(
      within(await screen.findByRole('dialog', { name: 'Add account' })).getByRole('button', {
        name: /Savings account/
      })
    );
    const accountDialog = await screen.findByRole('dialog', { name: 'Add savings account' });
    await user.type(within(accountDialog).getByLabelText('Balance now'), '8650');
    await user.type(within(accountDialog).getByLabelText('Name'), 'Cash ISA');
    await user.type(within(accountDialog).getByLabelText('Rate (AER)'), '4.5');
    await user.click(within(accountDialog).getByRole('button', { name: 'Add account' }));
    expect(await screen.findByRole('button', { name: 'Edit Cash ISA' })).toHaveTextContent(
      'Savings · 4.5%'
    );
    // Savings stay out of free to spend, and the summary says so
    const summary = screen.getByRole('complementary', { name: 'Your first cycle' });
    expect(summary).toHaveTextContent('Everyday£7,895.00');
    expect(summary).toHaveTextContent('Kept out of free to spend: Cash ISA (£8,650.00).');
    expect(screen.getByRole('button', { name: /Your accounts/ })).toHaveTextContent('2 accounts');
    await cont(user);

    await user.click(await screen.findByRole('button', { name: 'Add custom payment' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add recurring payment' });
    await user.type(within(dialog).getByLabelText('Name'), 'ISA top-up');
    await user.type(within(dialog).getByLabelText('Amount'), '250');
    await chooseCategory(user, { dialog, category: 'Savings' });
    await user.click(within(dialog).getByRole('radio', { name: 'Move money' }));
    await user.click(within(dialog).getByRole('button', { name: 'Add payment' }));
    expect(await screen.findByRole('button', { name: 'Edit ISA top-up' })).toHaveTextContent(
      'Into Cash ISA'
    );
    await cont(user);
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    await user.click(await screen.findByRole('button', { name: 'Finish setup' }));

    expect(
      await screen.findByRole('heading', { name: "You're all set, Test" })
    ).toBeInTheDocument();
    const [{ input }] = api.callsTo('CreateBudget') as [{ input: Record<string, unknown> }];
    expect(input).toMatchObject({
      bankBalance: 7895,
      paidIntoName: 'Everyday',
      accounts: [
        {
          key: expect.any(String),
          kind: 'SAVINGS',
          name: 'Cash ISA',
          balance: 8650,
          counts: false,
          interest: { rate: 4.5, frequency: null }
        }
      ],
      recurringPayments: [expect.objectContaining({ name: 'ISA top-up', amount: 250 })]
    });
    const [account] = input.accounts as { key: string }[];
    expect((input.recurringPayments as { paysInto: string }[])[0].paysInto).toBe(account.key);
  });

  it('saves the budget and opens the dashboard', async () => {
    const api = createFakeApi({ budget: null });
    const { user } = renderApp({ route: '/setup', api });

    await user.type(await screen.findByLabelText('Take-home pay per month'), '3,600');
    await cont(user);
    await user.type(await screen.findByLabelText('Balance now'), '9165');
    await cont(user);

    await user.click(await screen.findByRole('button', { name: 'Netflix' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add recurring payment' });
    await user.type(within(dialog).getByLabelText('Amount'), '20');
    await user.click(within(dialog).getByRole('button', { name: 'Add payment' }));
    await screen.findByRole('button', { name: 'Edit Netflix' });
    await cont(user);

    // Coming up is optional
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    expect(await findPageHeading('Check and finish')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Finish setup' }));

    expect(
      await screen.findByRole('heading', { name: "You're all set, Test" })
    ).toBeInTheDocument();
    const [{ input }] = api.callsTo('CreateBudget') as [{ input: Record<string, unknown> }];
    expect(input).toMatchObject({
      bankBalance: 9165,
      paidIntoName: 'Current account',
      accounts: [],
      monthlyIncome: 3600,
      payday: { frequency: 'MONTHLY', type: 'LAST_DAY', bankHolidayRegion: 'ENGLAND_AND_WALES' },
      recurringPayments: [
        {
          name: 'Netflix',
          amount: 20,
          frequency: 'MONTHLY',
          category: 'SUBSCRIPTIONS',
          type: 'EXPENSE'
        }
      ],
      oneOffPayments: []
    });

    await user.click(screen.getByRole('button', { name: 'Go to dashboard' }));

    expect(await findPageHeading('Dashboard')).toBeInTheDocument();
    // It opens with the budget setup saved, rather than loading it again
    expect(api.callsTo('Budget')).toHaveLength(0);
  });

  it('says which one-offs are after payday, and that money out already counts', async () => {
    // Paid on the last working day, so the first cycle ends Fri 30 Oct
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-10-02T09:00:00'));
    const { user } = renderSetup();

    await user.type(await screen.findByLabelText('Take-home pay per month'), '3600');
    await cont(user);
    await user.type(await screen.findByLabelText('Balance now'), '1000');
    await cont(user);
    await cont(user);

    const add = async (name: string, { income }: { income: boolean }) => {
      await user.click(await screen.findByRole('button', { name: 'Add a one-off payment' }));
      const dialog = await screen.findByRole('dialog', { name: 'Add one-off payment' });
      if (income) await user.click(within(dialog).getByRole('button', { name: 'Income' }));
      await user.type(within(dialog).getByLabelText('Name'), name);
      await user.type(within(dialog).getByLabelText('Amount'), '100');
      await chooseCategory(user, { dialog, category: 'Gifts' });
      await user.click(within(dialog).getByLabelText('Due date'));
      await user.click(await screen.findByRole('button', { name: /next month/i }));
      await user.click(await screen.findByRole('button', { name: 'Friday, 20 November 2026' }));
      await user.click(within(dialog).getByRole('button', { name: 'Add payment' }));
      expect(await screen.findByText(name)).toBeInTheDocument();
    };
    await add('Gift', { income: false });
    await add('Bonus', { income: true });
    expect(screen.getByText('Fri 20 Nov')).toBeInTheDocument();
    expect(screen.getByText('Fri 20 Nov · Not counted yet')).toBeInTheDocument();
    await cont(user);

    expect(await findPageHeading('Check and finish')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Coming up · 0 due this cycle · 2 after payday' })
    ).toBeInTheDocument();
    expect(screen.getByText(/This includes one-offs after payday\./)).toBeInTheDocument();
  });

  it('asks for a category before adding a payment, but has a suggestion’s own', async () => {
    const { user } = renderSetup();
    await user.type(await screen.findByLabelText('Take-home pay per month'), '3600');
    await cont(user);
    await user.type(await screen.findByLabelText('Balance now'), '1000');
    await cont(user);

    await user.click(await screen.findByRole('button', { name: 'Netflix' }));
    const suggested = await screen.findByRole('dialog', { name: 'Add recurring payment' });
    expect(within(suggested).getByRole('combobox', { name: 'Category' })).toHaveTextContent(
      'Subscriptions'
    );
    await user.keyboard('{Escape}');

    const refuses = async (title: string) => {
      const dialog = await screen.findByRole('dialog', { name: title });
      await user.type(within(dialog).getByLabelText('Name'), 'Mystery');
      await user.type(within(dialog).getByLabelText('Amount'), '10');
      await user.click(within(dialog).getByRole('button', { name: 'Add payment' }));
      expect(within(dialog).getByText('Choose a category')).toBeInTheDocument();
      await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
      expect(screen.queryByText('Mystery')).not.toBeInTheDocument();
    };
    await user.click(await screen.findByRole('button', { name: 'Add custom payment' }));
    await refuses('Add recurring payment');
    await cont(user);
    await user.click(await screen.findByRole('button', { name: 'Add a one-off payment' }));
    await refuses('Add one-off payment');
  });

  it('opens the dashboard when setup was finished on another device', async () => {
    const api = createFakeApi({ budget: null });
    const { user } = renderApp({ route: '/setup', api });

    await user.type(await screen.findByLabelText('Take-home pay per month'), '3600');
    await cont(user);
    await user.type(await screen.findByLabelText('Balance now'), '500');
    await cont(user);
    await cont(user);
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    // Finished elsewhere while this page was open
    api.db.budget = freshBudget();
    await user.click(await screen.findByRole('button', { name: 'Finish setup' }));

    expect(await findPageHeading('Dashboard')).toBeInTheDocument();
  });

  it('keeps the answers when saving fails', async () => {
    const api = createFakeApi({ budget: null });
    api.failNext('CreateBudget', { code: 'INTERNAL_SERVER_ERROR' });
    const { user } = renderApp({ route: '/setup', api });

    await user.type(await screen.findByLabelText('Take-home pay per month'), '3600');
    await cont(user);
    await user.type(await screen.findByLabelText('Balance now'), '500');
    await cont(user);
    await cont(user);
    await user.click(await screen.findByRole('button', { name: 'Skip for now' }));
    await user.click(await screen.findByRole('button', { name: 'Finish setup' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't save your setup");

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { name: "You're all set, Test" })
    ).toBeInTheDocument();
  });

  describe('on mobile', () => {
    afterEach(() => resetViewport());

    it('goes back with the arrow in the header, and shows free to spend on the payment steps', async () => {
      setViewportWidth(390);
      const { user } = renderSetup();

      await user.type(await screen.findByLabelText('Take-home pay per month'), '3600');
      await cont(user);
      expect(await findPageHeading('Your accounts')).toBeInTheDocument();
      // The header says which step this is, so it isn't repeated above the heading
      expect(screen.getAllByText('Step 2 of 5 · Your accounts')).toHaveLength(1);

      await user.type(screen.getByLabelText('Balance now'), '1000');
      await cont(user);
      expect(await findPageHeading('Add your regular payments')).toBeInTheDocument();
      expect(screen.getByText(/^Free to spend · until/)).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Back' }));
      expect(await findPageHeading('Your accounts')).toBeInTheDocument();
    });
  });
});
