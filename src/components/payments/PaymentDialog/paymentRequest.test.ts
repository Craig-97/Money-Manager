import { describe, expect, it } from 'vitest';
import { Payment } from '~/lib/payments';
import { FormAccount } from './paymentAccounts';
import {
  createOneOffInput,
  createRecurringInput,
  draftPayment,
  RequestSource,
  updateOneOffInput,
  updateRecurringInput
} from './paymentRequest';
import { recurringValues } from './paymentTestValues';

const account = (id: string, overrides: Partial<FormAccount> = {}): FormAccount => ({
  id,
  name: id,
  counts: true,
  kind: 'SPENDING',
  paidInto: false,
  balance: 0,
  ...overrides
});
const accounts = [account('main', { paidInto: true }), account('spare')];

const source = (overrides: Partial<RequestSource> = {}): RequestSource => ({
  values: recurringValues(),
  category: 'SUBSCRIPTIONS',
  accounts: [account('main', { paidInto: true })],
  amount: 9.99,
  iconUrl: null,
  ...overrides
});

const saved = (overrides: Record<string, unknown> = {}) =>
  ({
    kind: 'recurring',
    id: 'p1',
    account: null,
    iconUrl: null,
    nonWorkingDay: null,
    ...overrides
  }) as unknown as Payment;

describe('createRecurringInput', () => {
  it('sends the schedule, ending and budget, and leaves out what was not chosen', () => {
    const input = createRecurringInput(source(), 'b1');
    expect(input).toMatchObject({
      name: 'Netflix',
      amount: 9.99,
      type: 'EXPENSE',
      frequency: 'MONTHLY',
      firstPaymentDate: '2026-10-05',
      lastPaymentDate: null,
      renewalDate: null,
      budgetId: 'b1'
    });
    for (const key of ['account', 'paysInto', 'nonWorkingDay', 'iconUrl', 'debt']) {
      expect(input).not.toHaveProperty(key);
    }
  });

  it('trims the name and sends the account, a chosen weekend rule, the logo and a debt', () => {
    const values = recurringValues({
      name: ' Card ',
      account: 'spare',
      nonWorkingDay: 'BEFORE',
      tracked: true,
      balance: '300',
      apr: '20'
    });
    const input = createRecurringInput(
      source({ values, accounts, iconUrl: 'https://x.test/i.png' }),
      'b1'
    );
    expect(input).toMatchObject({
      name: 'Card',
      account: 'spare',
      nonWorkingDay: 'BEFORE',
      iconUrl: 'https://x.test/i.png',
      debt: { balance: 300, apr: 20, startingBalance: null }
    });
  });

  it('sends where money moves to for an expense that is not a debt', () => {
    const values = recurringValues({ paysInto: 'spare' });
    expect(createRecurringInput(source({ values, accounts }), 'b1').paysInto).toBe('spare');
  });
});

describe('updateRecurringInput', () => {
  it('leaves the schedule out when it did not change', () => {
    const before = recurringValues();
    const values = recurringValues({ name: 'Netflix 4K' });
    const input = updateRecurringInput(source({ values }), { payment: saved(), before });
    expect(input.name).toBe('Netflix 4K');
    expect(input).not.toHaveProperty('frequency');
    expect(input).not.toHaveProperty('firstPaymentDate');
  });

  it('sends the schedule when the frequency or first date changed', () => {
    const before = recurringValues();
    const values = recurringValues({ frequency: 'WEEKLY' });
    expect(updateRecurringInput(source({ values }), { payment: saved(), before })).toMatchObject({
      frequency: 'WEEKLY',
      firstPaymentDate: '2026-10-05'
    });
  });

  it('sends the weekend rule and logo only when they differ from what is saved', () => {
    const before = recurringValues();
    const values = recurringValues({ nonWorkingDay: 'NEXT' });
    const same = updateRecurringInput(source({ values, iconUrl: 'u' }), {
      payment: saved({ nonWorkingDay: 'NEXT', iconUrl: 'u' }),
      before
    });
    expect(same).not.toHaveProperty('nonWorkingDay');
    expect(same).not.toHaveProperty('iconUrl');
    const changed = updateRecurringInput(source({ values }), { payment: saved(), before });
    expect(changed.nonWorkingDay).toBe('NEXT');
  });

  it('stops tracking a debt with null, and clears a saved rate end that was emptied', () => {
    const debt = recurringValues({
      tracked: true,
      balance: '50',
      apr: '5',
      rateEnds: '2027-01-01'
    });
    const stop = updateRecurringInput(source({ values: recurringValues() }), {
      payment: saved(),
      before: debt
    });
    expect(stop.debt).toBeNull();
    const cleared = updateRecurringInput(source({ values: { ...debt, rateEnds: '' } }), {
      payment: saved(),
      before: debt
    });
    expect(cleared.debt?.rateEndsOn).toBeNull();
  });

  it('sends a null paysInto to stop moving money', () => {
    const before = recurringValues({ paysInto: 'spare' });
    const input = updateRecurringInput(source({ values: recurringValues(), accounts }), {
      payment: saved(),
      before
    });
    expect(input.paysInto).toBeNull();
  });
});

describe('one-off payments', () => {
  const values = recurringValues({ date: '2026-10-20' });

  it('creates with the date, category, reminder and budget', () => {
    const input = createOneOffInput(source({ values, category: 'GENERAL' }), {
      budgetId: 'b1',
      id: 'p1',
      changeBalance: false
    });
    expect(input).toMatchObject({
      name: 'Netflix',
      dueDate: '2026-10-20',
      category: 'GENERAL',
      dueReminder: { off: false, days: null },
      budgetId: 'b1',
      id: 'p1'
    });
    // Still to pay, so there's nothing to say about the balance
    expect(input).not.toHaveProperty('paid');
    expect(input).not.toHaveProperty('changeBalance');
  });

  it('creates one already paid on the day it was paid, saying whether the balance changes', () => {
    const paid = { ...values, paid: true, paidOn: '2026-10-01' };
    const options = { budgetId: 'b1', id: 'p1', changeBalance: false };
    expect(createOneOffInput(source({ values: paid }), options)).toMatchObject({
      dueDate: '2026-10-01',
      paid: true,
      changeBalance: false
    });
  });

  it('updates without what has not changed', () => {
    const input = updateOneOffInput(source({ values }), saved({ kind: 'oneOff' }));
    expect(input).not.toHaveProperty('account');
    expect(input).not.toHaveProperty('iconUrl');
    expect(input).not.toHaveProperty('budgetId');
  });
});

describe('draftPayment', () => {
  it('is a recurring or one-off payment with no budget', () => {
    const recurring = draftPayment('recurring', source());
    expect(recurring.kind).toBe('recurring');
    expect(recurring.input).not.toHaveProperty('budgetId');
    const oneOff = draftPayment(
      'oneOff',
      source({ values: recurringValues({ date: '2026-10-20' }) })
    );
    expect(oneOff).toMatchObject({ kind: 'oneOff', input: { dueDate: '2026-10-20' } });
  });
});
