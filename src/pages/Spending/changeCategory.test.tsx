import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import { PaymentCategory } from '~/graphql/generated';
import { apiDateFromToday as fromToday } from '~/test/dates';
import { createFakeApi, FakePaidPayment, freshBudget } from '~/test/fakeApi';
import { holdCalls } from '~/test/holdCalls';
import { renderApp } from '~/test/renderApp';
import { resetViewport, setViewportWidth } from '~/test/viewport';

// Mid-cycle, as the payday prompt would cover the Dashboard just after a payday. Only Date is faked.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-15T09:00:00'));
});
afterEach(() => {
  vi.useRealTimers();
  resetViewport();
});

const paid = (
  id: string,
  {
    day,
    name,
    category = 'GENERAL',
    ...fields
  }: { day: number; name: string; category?: PaymentCategory } & Partial<FakePaidPayment>
): FakePaidPayment => ({
  id,
  kind: 'PAID',
  recurringPaymentId: null,
  name,
  category,
  type: 'EXPENSE',
  date: fromToday(day),
  amount: 10,
  estimated: false,
  frequency: null,
  iconUrl: null,
  account: null,
  paysInto: null,
  ...fields
});
const gym = { name: 'Gym', recurringPaymentId: 'gym', frequency: 'MONTHLY' } as const;

/* A cycle ten days old and the one before it, and a one-off paid today that's still on the Dashboard */
const budget = () =>
  freshBudget({
    cycleStartedOn: fromToday(-10),
    oneOffPayments: [
      {
        id: 'chinese',
        name: 'Chinese',
        amount: 33.6,
        dueDate: fromToday(0),
        type: 'EXPENSE',
        category: 'GENERAL',
        paidAt: fromToday(0)
      }
    ],
    payCycles: [
      {
        start: fromToday(-10),
        end: null,
        recordedFrom: null,
        payments: [
          paid('pizza-1', { day: -1, name: 'Pizza Hut' }),
          paid('refund', { day: -1, name: 'Pizza Hut', type: 'INCOME' }),
          paid('gym-1', { ...gym, day: -3 })
        ]
      },
      {
        start: fromToday(-40),
        end: fromToday(-11),
        recordedFrom: null,
        payments: [
          paid('pizza-2', { day: -20, name: 'pizza hut ' }),
          paid('pizza-3', { day: -25, name: 'Pizza Hut', category: 'GIFTS' }),
          paid('gym-2', { ...gym, day: -33 })
        ]
      }
    ]
  });

const open = async (api = createFakeApi({ budget: budget() })) => {
  const view = renderApp({ route: '/spending', api });
  await screen.findByRole('region', { name: 'Key figures' });
  const openFor = async (name: string) => {
    await view.user.click(screen.getAllByRole('button', { name })[0]);
    return screen.findByRole('dialog', { name: 'Change category' });
  };
  const pick = (dialog: HTMLElement, category: string) =>
    view.user.click(within(dialog).getByRole('button', { name: category }));
  // Every payment's id and category, as saved
  const saved = () =>
    Object.fromEntries(
      api.db.budget!.payCycles!.flatMap(cycle =>
        cycle.payments.map(payment => [payment.id, payment.category])
      )
    );
  return { ...view, api, openFor, pick, saved };
};

describe('changing a past payment’s category', () => {
  it('changes one-offs of the same name, type and category in every cycle', async () => {
    const { api, openFor, pick, saved } = await open();

    const dialog = await openFor('Pizza Hut');
    expect(within(dialog).getByRole('button', { name: 'General' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(within(dialog).getByRole('switch', { name: 'Change the others too' })).toBeChecked();
    expect(dialog).toHaveTextContent('1 more payment called Pizza Hut in General');
    expect(within(dialog).queryByRole('button', { name: 'Income' })).not.toBeInTheDocument();
    await pick(dialog, 'Eating out');

    expect(await screen.findByText('2 Pizza Hut payments moved to Eating out')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(api.callsTo('UpdatePaidCategory')).toEqual([
      { ids: ['pizza-1', 'pizza-2'], category: 'EATING_OUT' }
    ]);
    expect(saved()).toEqual({
      'pizza-1': 'EATING_OUT',
      refund: 'GENERAL',
      'gym-1': 'GENERAL',
      'pizza-2': 'EATING_OUT',
      'pizza-3': 'GIFTS',
      'gym-2': 'GENERAL'
    });
    // The page follows from the reply
    expect(
      screen.getByRole('button', { name: 'Change category for Pizza Hut, Eating out' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Eating out/ })).toHaveTextContent('£10.00');
  });

  it('changes only the one picked with the others left out', async () => {
    const { user, openFor, pick, saved } = await open();

    const dialog = await openFor('Pizza Hut');
    await user.click(within(dialog).getByRole('switch'));
    await pick(dialog, 'Eating out');

    expect(await screen.findByText('Pizza Hut moved to Eating out')).toBeInTheDocument();
    expect(saved()).toMatchObject({ 'pizza-1': 'EATING_OUT', 'pizza-2': 'GENERAL' });
  });

  it('changes everything a recurring payment has paid', async () => {
    const { openFor, pick, saved } = await open();

    const dialog = await openFor('Gym');
    expect(dialog).toHaveTextContent('Changes every Gym payment, past and future.');
    expect(within(dialog).queryByRole('switch')).not.toBeInTheDocument();
    await pick(dialog, 'Personal care');

    expect(await screen.findByText('Gym moved to Personal care')).toBeInTheDocument();
    expect(saved()).toMatchObject({ 'gym-1': 'PERSONAL_CARE', 'gym-2': 'PERSONAL_CARE' });
  });

  it('changes one that’s still on the Dashboard there too', async () => {
    const { user, openFor, pick } = await open();

    await pick(await openFor('Chinese'), 'Eating out');
    await screen.findByText('Chinese moved to Eating out');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getAllByRole('link', { name: 'Dashboard' })[0]);
    await user.click(await screen.findByRole('radio', { name: /^One-off/ }));

    const row = (await screen.findByRole('button', { name: 'Chinese' })).closest('[role=row]');
    expect(row).toHaveTextContent('Eating out');
  });

  it('offers the income categories for money in', async () => {
    const { user } = await open();
    await user.click(screen.getAllByRole('button', { name: 'Pizza Hut' })[1]);
    const dialog = await screen.findByRole('dialog', { name: 'Change category' });

    const choices = within(within(dialog).getByRole('group', { name: 'Category' }));
    expect(choices.getAllByRole('button').map(button => button.textContent)).toEqual([
      'Expenses',
      'General',
      'Gifts',
      'Income',
      'Transfers'
    ]);
    expect(within(dialog).queryByRole('switch')).not.toBeInTheDocument();
  });

  it('saves nothing for the category it has already', async () => {
    const { api, openFor, pick } = await open();

    await pick(await openFor('Gym'), 'General');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(api.callsTo('UpdatePaidCategory')).toHaveLength(0);
  });

  it('stays open to try again when saving fails', async () => {
    const { api, openFor, pick } = await open();
    api.failNext('UpdatePaidCategory', {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Something went wrong'
    });

    const dialog = await openFor('Gym');
    await pick(dialog, 'Personal care');

    expect(await screen.findByText('Something went wrong')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'General' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await pick(dialog, 'Personal care');
    expect(await screen.findByText('Gym moved to Personal care')).toBeInTheDocument();
  });

  it('saves once, however many times it’s pressed', async () => {
    const calls = holdCalls(createFakeApi({ budget: budget() }), 'UpdatePaidCategory');
    const { api, openFor, pick } = await open(calls.api);

    const dialog = await openFor('Gym');
    await pick(dialog, 'Personal care');
    await pick(dialog, 'Bills');
    expect(calls.held()).toBe(1);
    calls.release();

    expect(await screen.findByText('Gym moved to Personal care')).toBeInTheDocument();
    expect(api.callsTo('UpdatePaidCategory')).toHaveLength(1);
  });

  it('leaves the list it was narrowed to, which then says it’s empty', async () => {
    const { user, openFor, pick } = await open();
    await user.click(screen.getByRole('button', { name: /^General/ }));
    const filter = screen.getByRole('combobox', { name: 'Category' });
    expect(filter).toHaveTextContent('General');

    await pick(await openFor('Gym'), 'Personal care');
    await screen.findByText('Gym moved to Personal care');

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Gym' })).not.toBeInTheDocument()
    );
    expect(screen.getAllByRole('button', { name: 'Pizza Hut' })).toHaveLength(2);
    expect(filter).toHaveTextContent('General');
  });

  it('still says what it’s narrowed to once nothing has that category', async () => {
    const only = budget();
    only.oneOffPayments = [];
    only.payCycles![0].payments = only.payCycles![0].payments.filter(({ name }) => name === 'Gym');
    only.payCycles![1].payments = [];
    const { user, openFor, pick } = await open(createFakeApi({ budget: only }));
    await user.click(screen.getByRole('button', { name: /^General/ }));

    await pick(await openFor('Gym'), 'Personal care');
    await screen.findByText('Gym moved to Personal care');

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Gym' })).not.toBeInTheDocument()
    );
    const filter = screen.getByRole('combobox', { name: 'Category' });
    expect(filter).toHaveTextContent('General');
  });

  it('works by keyboard', async () => {
    const { user, api, openFor } = await open();
    screen.getByRole('button', { name: 'Gym' }).focus();
    await user.keyboard('{Enter}');
    const dialog = await screen.findByRole('dialog', { name: 'Change category' });

    within(dialog).getByRole('button', { name: 'Personal care' }).focus();
    await user.keyboard('{Enter}');
    await screen.findByText('Gym moved to Personal care');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    // Escape changes nothing
    await openFor('Gym');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(api.callsTo('UpdatePaidCategory')).toHaveLength(1);
  });

  it('changes one whose amount was never recorded', async () => {
    const unknown = budget();
    unknown.payCycles![0].payments.push(paid('lost', { day: -2, name: 'Lost', amount: null }));
    const { openFor, pick, saved } = await open(createFakeApi({ budget: unknown }));

    await pick(await openFor('Lost'), 'Bills');

    expect(await screen.findByText('Lost moved to Bills')).toBeInTheDocument();
    expect(saved()).toMatchObject({ lost: 'BILLS' });
  });

  it('opens from a payment on a phone', async () => {
    setViewportWidth(375);
    const { user } = renderApp({ route: '/spending', api: createFakeApi({ budget: budget() }) });

    await user.click(await screen.findByRole('button', { name: /^C?Chinese/ }));

    expect(await screen.findByRole('dialog', { name: 'Change category' })).toHaveTextContent(
      'Chinese'
    );
  });
});
