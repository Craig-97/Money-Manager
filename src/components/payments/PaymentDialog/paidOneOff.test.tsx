import { throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ServerError } from '@apollo/client/errors';
import { screen, waitFor, within } from '@testing-library/react';
import { CreateOneOffPaymentInput } from '~/graphql/generated';
import { chooseCategory } from '~/test/chooseCategory';
import { apiDate } from '~/test/dates';
import { FakeBudget, freshBudget } from '~/test/fakeApi';
import { renderApp } from '~/test/renderApp';

// Friday 2 October 2026, with £1,000.00 in the bank typed in on Wednesday. Only Date is faked.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-02T09:00:00'));
});
afterEach(() => vi.useRealTimers());

const OUR_SIDE = 'Something went wrong on our side, so try again later.';
const CONNECTION = 'Check your connection and try again.';
const badGateway = new ServerError('Bad gateway', {
  response: new Response('', { status: 502 }),
  bodyText: ''
});

const openAdd = async (overrides: Partial<FakeBudget> = {}) => {
  const view = renderApp({
    route: '/dashboard',
    budget: freshBudget({
      currentAccount: { balanceUpdatedAt: apiDate('2026-09-30') },
      ...overrides
    })
  });
  const open = async () => {
    await view.user.click(await screen.findByRole('button', { name: 'One-off payment' }));
    return within(await screen.findByRole('dialog', { name: 'Add one-off payment' }));
  };
  const form = await open();
  const fill = async (dialog: typeof form, amount = '42.50') => {
    await view.user.type(dialog.getByLabelText('Name'), 'Tesco');
    await view.user.type(dialog.getByLabelText('Amount'), amount);
    await chooseCategory(view.user, { dialog: screen.getByRole('dialog'), category: 'General' });
  };
  const add = (dialog: typeof form) =>
    view.user.click(dialog.getByRole('button', { name: 'Add payment' }));
  const sent = () =>
    view.api.callsTo('CreateOneOffPayment').map(call => call.input as CreateOneOffPaymentInput);
  return { ...view, form, open, fill, add, sent };
};

describe('adding a one-off that has already been paid', () => {
  it('starts on already paid, today, coming off the balance', async () => {
    const { api, form, fill, add, sent } = await openAdd();

    expect(form.getByRole('radio', { name: 'Already paid' })).toBeChecked();
    expect(form.getByRole('radio', { name: 'Today' })).toBeChecked();
    expect(form.getByRole('switch', { name: 'Take it off your balance' })).toBeChecked();
    expect(form.queryByText('Due date')).not.toBeInTheDocument();
    await fill(form);
    expect(form.getByRole('status')).toHaveTextContent('Bank balance £1,000.00 → £957.50');
    await add(form);

    expect(await screen.findByText('Added Tesco · £42.50 off your balance')).toBeInTheDocument();
    expect(sent()).toEqual([
      expect.objectContaining({ dueDate: '2026-10-02', paid: true, changeBalance: true })
    ]);
    expect(api.db.budget?.bankBalance).toBe(957.5);
    // The dashboard follows from the reply, without loading the budget again
    const hero = screen.getByRole('article', { name: 'Free to spend' });
    await waitFor(() => expect(within(hero).getByText('£957.50')).toBeInTheDocument());
  });

  it('leaves the balance alone for a day before it was updated, and undoing it does too', async () => {
    const { user, api, form, fill, add, sent } = await openAdd();
    await fill(form);
    await user.click(form.getByRole('button', { name: 'Other day' }));
    // Days to come can't be picked
    expect(await screen.findByRole('button', { name: / 3 October 2026/ })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Go to the Previous Month' }));
    await user.click(screen.getByRole('button', { name: / 28 September 2026/ }));

    expect(form.getByRole('button', { name: 'Mon 28 Sep' })).toHaveAccessibleDescription(
      'When did you pay?'
    );
    expect(form.getByRole('switch')).not.toBeChecked();
    expect(form.getByRole('status')).toHaveTextContent(
      'You updated it on Wed 30 Sep, so it should already include this'
    );
    await add(form);

    expect(await screen.findByText('Added Tesco')).toBeInTheDocument();
    expect(sent()).toEqual([
      expect.objectContaining({ dueDate: '2026-09-28', paid: true, changeBalance: false })
    ]);
    expect(api.db.budget?.bankBalance).toBe(1000);

    await user.click(screen.getByRole('radio', { name: /^One-off/ }));
    await user.click(await screen.findByRole('button', { name: 'More actions for Tesco' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mark as unpaid' }));
    // Nothing goes back on, and it doesn't say it did
    expect(await screen.findByText('Tesco marked as unpaid')).toBeInTheDocument();
    expect(api.db.budget?.bankBalance).toBe(1000);
  });

  it('isn’t added, or taken off the balance, without a category', async () => {
    const { user, api, form, add, sent } = await openAdd();
    expect(form.getByRole('combobox', { name: 'Category' })).toHaveTextContent('Choose one');
    await user.type(form.getByLabelText('Name'), 'Tesco');
    await user.type(form.getByLabelText('Amount'), '42.50');
    await add(form);

    expect(form.getByRole('alert')).toHaveTextContent('Choose a category');
    expect(sent()).toHaveLength(0);
    expect(api.db.budget!.oneOffPayments.map(({ name }) => name)).not.toContain('Tesco');
  });

  it('can be told not to change the balance', async () => {
    const { user, form, fill, add, sent } = await openAdd();
    await fill(form);
    await user.click(form.getByRole('switch'));
    expect(form.getByRole('status')).toHaveTextContent('Stays at £1,000.00');
    await add(form);

    await screen.findByText('Added Tesco');
    expect(sent()).toEqual([expect.objectContaining({ paid: true, changeBalance: false })]);
  });

  it('words it for money in', async () => {
    const { user, form, fill, add } = await openAdd();
    await fill(form);
    await user.click(form.getByRole('button', { name: 'Income' }));

    expect(form.getByRole('radio', { name: 'Already received' })).toBeChecked();
    expect(form.getByRole('radio', { name: 'Still to come' })).toBeInTheDocument();
    expect(form.getByText('When did it come in?')).toBeInTheDocument();
    expect(form.getByRole('switch', { name: 'Add it to your balance' })).toBeChecked();
    await add(form);
    expect(
      await screen.findByText('Added Tesco · £42.50 added to your balance')
    ).toBeInTheDocument();
  });

  it('is still there to add one to pay later, with a due date and reminder', async () => {
    const { user, api, form, fill, add, sent } = await openAdd();
    await user.click(form.getByRole('radio', { name: 'Still to pay' }));
    expect(form.getByLabelText('Due date')).toHaveTextContent('Fri 9 Oct');
    expect(form.queryByRole('switch')).not.toBeInTheDocument();
    await user.click(form.getByRole('button', { name: /More options/ }));
    expect(form.getByLabelText('Remind me before it’s due')).toBeInTheDocument();
    await fill(form);
    await add(form);

    await screen.findByText('Added Tesco');
    expect(sent()[0]).not.toHaveProperty('paid');
    expect(sent()[0]).toMatchObject({ dueDate: '2026-10-09' });
    expect(api.db.budget?.bankBalance).toBe(1000);
  });

  it('takes the same name again', async () => {
    const { api, form, open, fill, add } = await openAdd();
    await fill(form);
    await add(form);
    await screen.findByText('Added Tesco · £42.50 off your balance');
    const again = await open();
    await fill(again, '10');
    await add(again);

    await screen.findByText('Added Tesco · £10.00 off your balance');
    const tescos = api.db.budget?.oneOffPayments.filter(payment => payment.name === 'Tesco');
    expect(tescos).toHaveLength(2);
    expect(api.db.budget?.bankBalance).toBe(947.5);
  });

  it('sends the same id when tried again, and a new one once something changes', async () => {
    const { user, api, form, fill, add, sent } = await openAdd();
    await fill(form);
    api.failNext('CreateOneOffPayment', { code: 'INTERNAL_SERVER_ERROR' });
    await add(form);
    await waitFor(() => expect(sent()).toHaveLength(1));
    api.failNext('CreateOneOffPayment', { code: 'INTERNAL_SERVER_ERROR' });
    await add(form);
    await waitFor(() => expect(sent()).toHaveLength(2));
    await user.type(form.getByLabelText('Name'), ' shop');
    await add(form);
    await waitFor(() => expect(sent()).toHaveLength(3));

    const ids = sent().map(input => input.id);
    expect(ids[0]).toMatch(/^[0-9a-f]{24}$/);
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).not.toBe(ids[0]);
  });

  it.each([
    { when: 'the API breaks', failure: { code: 'INTERNAL_SERVER_ERROR' }, why: OUR_SIDE },
    { when: 'the API is down', failure: badGateway, why: OUR_SIDE },
    { when: 'there is no connection', failure: new TypeError('Failed to fetch'), why: CONNECTION }
  ])('says what it couldn’t add when $when', async ({ failure, why }) => {
    const { api, form, fill, add } = await openAdd();
    await fill(form);
    if (failure instanceof Error) {
      vi.spyOn(api.link, 'request').mockReturnValueOnce(throwError(() => failure));
    } else api.failNext('CreateOneOffPayment', failure);
    await add(form);

    expect(await screen.findByText(`Couldn't add Tesco. ${why}`)).toBeInTheDocument();
    // Still open, with what was typed
    expect(form.getByLabelText('Name')).toHaveValue('Tesco');
  });

  it('says what it couldn’t save when editing one', async () => {
    const { user, api, form, fill, add } = await openAdd();
    await fill(form);
    await add(form);
    await user.click(screen.getByRole('radio', { name: /^One-off/ }));
    await user.click(await screen.findByRole('button', { name: 'More actions for Tesco' }));
    await user.click(await screen.findByRole('menuitem', { name: /^Edit/ }));
    const dialog = within(await screen.findByRole('dialog'));
    await user.type(dialog.getByLabelText('Name'), ' shop');
    api.failNext('UpdateOneOffPayment', { code: 'INTERNAL_SERVER_ERROR' });
    await user.click(dialog.getByRole('button', { name: /^Save/ }));

    expect(await screen.findByText(`Couldn't save Tesco shop. ${OUR_SIDE}`)).toBeInTheDocument();
  });

  it('is not offered when editing one', async () => {
    const { user, form, fill, add } = await openAdd();
    await fill(form);
    await add(form);
    await user.click(screen.getByRole('radio', { name: /^One-off/ }));
    await user.click(await screen.findByRole('button', { name: 'More actions for Tesco' }));
    await user.click(await screen.findByRole('menuitem', { name: /^Edit/ }));

    const edit = within(await screen.findByRole('dialog', { name: 'Edit one-off payment' }));
    expect(edit.queryByRole('radio', { name: 'Already paid' })).not.toBeInTheDocument();
    expect(edit.getByLabelText('Due date')).toHaveTextContent('Fri 2 Oct');
    // Not due, nor overdue later on
    expect(edit.getByText('Paid · Fri 2 Oct')).toBeInTheDocument();
  });
});
