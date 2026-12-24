import { describe, expect, it } from 'vitest';
import { isPaidOnOk, paidPayment } from './paidPayment';
import { FormAccount } from './paymentAccounts';
import { PaymentFormValues } from './paymentFormValues';
import { recurringValues } from './paymentTestValues';
import { day, TODAY } from '~/test/dates';

// Today is Friday 2 October 2026; the balance was typed in on Wednesday
const main: FormAccount = {
  id: 'main',
  name: 'Current account',
  kind: 'SPENDING',
  counts: true,
  paidInto: true,
  balance: 500,
  balanceUpdatedAt: day('2026-09-30')
};
const joint: FormAccount = { ...main, id: 'joint', name: 'Joint', paidInto: false, balance: 80 };

const paid = (
  overrides: Partial<PaymentFormValues> = {},
  { accounts = [main], amount = 42.5 as number | null } = {}
) =>
  paidPayment(recurringValues({ paid: true, paidOn: '2026-10-02', ...overrides }), {
    accounts,
    today: TODAY,
    amount
  });

describe('paidPayment', () => {
  it('takes money out off the balance, saying what it goes to', () => {
    const { today, yesterday, changesBalance, balance } = paid();
    expect([today, yesterday]).toEqual(['2026-10-02', '2026-10-01']);
    expect(changesBalance).toBe(true);
    expect(balance).toEqual({ text: 'Bank balance', now: '£500.00', after: '£457.50' });
  });

  it('adds money in', () => {
    expect(paid({ type: 'INCOME' }).balance.after).toBe('£542.50');
  });

  it('shows only the balance now until there is an amount', () => {
    expect(paid({}, { amount: null }).balance).toMatchObject({ now: '£500.00', after: null });
  });

  it('names the account it goes out of when there are several', () => {
    const accounts = [main, joint];
    expect(paid({ account: 'joint' }, { accounts }).balance).toEqual({
      text: 'Joint',
      now: '£80.00',
      after: '£37.50'
    });
  });

  it('leaves a balance typed in after it was paid alone, saying when that was', () => {
    const { changesBalance, balance } = paid({ paidOn: '2026-09-29' });
    expect(changesBalance).toBe(false);
    expect(balance.text).toBe('You updated it on Wed 30 Sep, so it should already include this');
    // Paid the same day, there's no telling which came first, so it comes off
    expect(paid({ paidOn: '2026-09-30' }).changesBalance).toBe(true);
  });

  it('does what was chosen over what the day suggests', () => {
    expect(paid({ paidOn: '2026-09-29', changeBalance: true }).balance.after).toBe('£457.50');
    const off = paid({ changeBalance: false });
    expect(off.changesBalance).toBe(false);
    expect(off.balance.text).toBe('Stays at £500.00, as it already includes this');
  });
});

describe('isPaidOnOk', () => {
  it('takes today and before, not a day to come', () => {
    expect(isPaidOnOk('2026-10-02', TODAY)).toBe(true);
    expect(isPaidOnOk('2026-09-01', TODAY)).toBe(true);
    expect(isPaidOnOk('2026-10-03', TODAY)).toBe(false);
    expect(isPaidOnOk('', TODAY)).toBe(false);
  });
});
