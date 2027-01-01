import { describe, expect, it } from 'vitest';
import { addDays } from '../dates';
import { PayCycle } from '../payday';
import { OneOffPayment, RecurringPayment } from '../payments';
import {
  Account,
  accountMeta,
  accountOf,
  accountTotals,
  hasSeveralSpending,
  isStale,
  updatedText
} from './accounts';
import { beforePaydayByAccount } from './beforePayday';
import { day, TODAY } from '~/test/dates';

const account = (fields: Partial<Account> & { id: string }): Account => ({
  name: fields.id,
  kind: 'SAVINGS',
  balance: 1000,
  counts: false,
  paidInto: false,
  interest: null,
  purpose: null,
  iconUrl: null,
  balanceUpdatedAt: TODAY,
  balanceTypedInAt: TODAY,
  ...fields
});

const current = account({
  id: 'current',
  name: 'Current account',
  kind: 'SPENDING',
  balance: 10000,
  counts: true,
  paidInto: true
});
const joint = account({
  id: 'joint',
  name: 'Joint bills',
  kind: 'SPENDING',
  balance: 2105,
  counts: true,
  purpose: 'Shared household bills'
});
const isa = account({
  id: 'isa',
  name: 'Cash ISA',
  balance: 8650,
  interest: {
    rate: 4.5,
    frequency: null,
    day: null,
    nextDate: null,
    accrued: 0,
    accruedTo: null,
    added: []
  }
});
const easy = account({ id: 'easy', name: 'Easy access', balance: 4200, counts: true });

describe('accounts', () => {
  it('adds up everything, after what is owed, and what counts in free to spend', () => {
    expect(accountTotals([current, isa, easy], { owed: 10000 })).toEqual({
      spending: 10000,
      savings: 12850,
      owed: 10000,
      netWorth: 12850,
      counted: 14200,
      countedCount: 2
    });
  });

  it('says how old a balance is, flagging one four weeks old', () => {
    expect(updatedText(isa, TODAY)).toBe('Updated today');
    expect(updatedText({ balanceUpdatedAt: day('2026-10-01') }, TODAY)).toBe('Updated yesterday');
    expect(updatedText({ balanceUpdatedAt: day('2026-09-23') }, TODAY)).toBe('Updated 9 days ago');
    const old = { ...isa, balanceUpdatedAt: day('2026-08-28') };
    expect(updatedText(old, TODAY)).toBe('Updated 5 weeks ago');
    expect(isStale(old, TODAY)).toBe(true);
    expect(isStale({ balanceUpdatedAt: day('2026-09-05') }, TODAY)).toBe(false);
  });

  it('describes each account under its name', () => {
    // One account to spend from: it's simply where you get paid
    expect(accountMeta(current, { several: false })).toBe('Where you get paid');
    // Several: each is spending, with what it's for, and a tag says where pay lands
    expect(accountMeta(current, { several: true })).toBe('Spending');
    expect(accountMeta(joint, { several: true })).toBe('Spending · Shared household bills');
    expect(accountMeta(isa, { several: true })).toBe('Savings · 4.5%');
    expect(accountMeta({ ...isa, purpose: 'Holiday fund' }, { several: false })).toBe(
      'Savings · 4.5% · Holiday fund'
    );
  });
});

describe('several spending accounts', () => {
  it('only offers a choice once there is a second account to spend from', () => {
    expect(hasSeveralSpending([current, isa, easy])).toBe(false);
    expect(hasSeveralSpending([current, joint, isa])).toBe(true);
  });

  it('takes a payment out of the account it names, else where pay lands', () => {
    expect(accountOf({ account: 'joint' }, [current, joint])).toBe(joint);
    expect(accountOf({ account: null }, [current, joint])).toBe(current);
    // An account deleted since
    expect(accountOf({ account: 'gone' }, [current, joint])).toBe(current);
  });
});

describe('before payday by account', () => {
  const cycle: PayCycle = {
    start: day('2026-09-25'),
    end: day('2026-10-30'),
    endUsual: day('2026-10-30')
  } as PayCycle;

  const recurring = (
    fields: Partial<RecurringPayment> & { id: string; amount: number; dueDate: Date }
  ) =>
    ({
      kind: 'recurring',
      name: fields.id,
      signedAmount: -fields.amount,
      type: 'EXPENSE',
      category: 'BILLS',
      frequency: 'ANNUALLY',
      firstPaymentDate: fields.dueDate,
      lastPaymentDate: null,
      thisCycle: [],
      renewalDate: null,
      dueReminder: { off: false, days: null },
      renewalReminder: { off: false, days: null },
      dueReminderDays: 1,
      renewalReminderDays: 0,
      debt: null,
      account: null,
      keptOut: null,
      paysInto: null,
      iconUrl: null,
      ...fields
    }) as RecurringPayment;
  const oneOff = (fields: Partial<OneOffPayment> & { id: string; amount: number; dueDate: Date }) =>
    ({
      kind: 'oneOff',
      name: fields.id,
      signedAmount: -fields.amount,
      type: 'EXPENSE',
      category: 'HOLIDAYS',
      paidAt: null,
      dueReminder: { off: false, days: null },
      dueReminderDays: 1,
      account: null,
      keptOut: null,
      iconUrl: null,
      ...fields
    }) as OneOffPayment;

  const holiday = account({
    id: 'holiday',
    name: 'Holiday spending',
    kind: 'SPENDING',
    balance: 180,
    counts: true
  });
  const payments = [
    recurring({ id: 'Netflix', amount: 12.99, dueDate: day('2026-10-21') }),
    recurring({ id: 'Energy', amount: 120, dueDate: day('2026-10-09'), account: 'joint' }),
    recurring({ id: 'ISA top-up', amount: 250, dueDate: day('2026-10-25'), paysInto: 'isa' }),
    // On payday itself: next cycle
    recurring({
      id: 'Joint bills top-up',
      amount: 600,
      dueDate: day('2026-10-30'),
      paysInto: 'joint'
    }),
    oneOff({ id: 'Hotel deposit', amount: 220, dueDate: day('2026-10-23'), account: 'holiday' })
  ];

  const rows = beforePaydayByAccount([current, joint, holiday, isa], {
    payments,
    cycle,
    today: TODAY
  });
  const rowOf = (id: string) => rows.find(row => row.account.id === id)!;

  it('takes each payment off its own account, and adds money moved into another', () => {
    expect(rowOf('current')).toMatchObject({ goesOut: 262.99, comesIn: 0, left: 9737.01 });
    expect(rowOf('current').movements.map(item => item.payment.name)).toEqual([
      'Netflix',
      'ISA top-up'
    ]);
    expect(rowOf('joint')).toMatchObject({ goesOut: 120, left: 1985 });
    expect(rowOf('isa')).toMatchObject({ comesIn: 250, left: 8900 });
    expect(rowOf('isa').movements[0].other).toBe(current);
  });

  it('keeps money moving on payday for the next cycle', () => {
    expect(rowOf('joint').onPayday).toEqual([
      expect.objectContaining({ amount: 600, other: current })
    ]);
    expect(rowOf('current').onPayday[0].amount).toBe(-600);
  });

  it('finds the lowest point, and an account that would go below £0', () => {
    expect(rowOf('holiday').lowest).toEqual({ amount: -40, date: day('2026-10-23') });
    expect(rowOf('holiday').belowFrom).toEqual(day('2026-10-23'));
    expect(rowOf('joint').belowFrom).toBeNull();
  });

  it('finds the first day it’s below £0, not the day it’s lowest', () => {
    const [row] = beforePaydayByAccount([holiday], {
      payments: [
        oneOff({ id: 'Hotel', amount: 220, dueDate: day('2026-10-05'), account: 'holiday' }),
        oneOff({ id: 'Taxi', amount: 50, dueDate: day('2026-10-20'), account: 'holiday' })
      ],
      cycle,
      today: TODAY
    });
    expect(row.belowFrom).toEqual(day('2026-10-05'));
    expect(row.lowest).toEqual({ amount: -90, date: day('2026-10-20') });
  });

  it('counts today’s balance as the lowest point when money comes in first', () => {
    // £8,650 today, then £250 more
    expect(rowOf('isa').lowest).toEqual({ amount: 8650, date: TODAY });
  });

  it('never puts the lowest point in the past, for a payment that’s overdue', () => {
    const [row] = beforePaydayByAccount([holiday], {
      payments: [
        oneOff({ id: 'Overdue', amount: 220, dueDate: addDays(TODAY, -1), account: 'holiday' })
      ],
      cycle,
      today: TODAY
    });
    expect(row.lowest).toEqual({ amount: -40, date: TODAY });
    expect(row.belowFrom).toEqual(TODAY);
  });
});
