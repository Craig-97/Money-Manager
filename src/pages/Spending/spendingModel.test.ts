import { describe, expect, it } from 'vitest';
import { SpendingQuery } from '~/graphql/generated';
import {
  cycleSpending,
  listPayments,
  rangeText,
  runningTotals,
  toCycles,
  usualCycle
} from './spendingModel';
import { day } from '~/test/dates';

type ApiCycle = NonNullable<SpendingQuery['budget']>['payCycles'][number];
type ApiPayment = ApiCycle['payments'][number];

let id = 0;
const paid = (date: string, fields: Partial<ApiPayment> = {}): ApiPayment => ({
  __typename: 'PaidPayment',
  id: String(++id),
  kind: 'PAID',
  recurringPaymentId: null,
  name: 'Tesco',
  category: 'GROCERIES',
  type: 'EXPENSE',
  date,
  amount: 10,
  estimated: false,
  frequency: null,
  iconUrl: null,
  account: null,
  keptOut: false,
  paysInto: null,
  ...fields
});
const recurring = (date: string, fields: Partial<ApiPayment> = {}) =>
  paid(date, {
    recurringPaymentId: 'r',
    frequency: 'MONTHLY',
    category: 'BILLS',
    name: 'Rent',
    ...fields
  });

const cycle = (start: string, fields: Partial<ApiCycle> = {}): ApiCycle => ({
  __typename: 'PayCycle',
  start,
  end: null,
  recordedFrom: null,
  payments: [],
  ...fields
});

const ACCOUNTS = [
  { id: 'isa', name: 'Cash ISA', counts: false, kind: 'SAVINGS' as const },
  { id: 'joint', name: 'Joint bills', counts: true, kind: 'SPENDING' as const },
  { id: 'work', name: 'Work card', counts: false, kind: 'SPENDING' as const }
];
const cyclesOf = (payCycles: ApiCycle[], payday = '2027-03-31') =>
  toCycles(payCycles, { accounts: ACCOUNTS, payday: day(payday) });

// The spec's real app check, newest first: history starts on 1 January
const SPEC = [
  cycle('2027-02-26', {
    payments: [
      recurring('2027-03-05', { amount: 50, paysInto: 'isa' }),
      recurring('2027-03-04', { amount: 600 }),
      paid('2027-03-01', { amount: 70 })
    ]
  }),
  cycle('2027-01-29', {
    end: '2027-02-25',
    payments: [
      paid('2027-02-20', { amount: 24, category: 'ENTERTAINMENT' }),
      paid('2027-02-12', { amount: 18, type: 'INCOME' }),
      recurring('2027-02-10', { amount: 95, frequency: 'ANNUALLY', category: 'TRANSPORT' }),
      recurring('2027-02-05', { amount: 50, paysInto: 'isa' }),
      recurring('2027-02-04', { amount: 600 }),
      paid('2027-02-01', { amount: 60 })
    ]
  }),
  cycle('2026-12-31', {
    end: '2027-01-28',
    recordedFrom: '2027-01-04',
    payments: [recurring('2027-01-04', { amount: 600 })]
  })
];
const today = day('2027-03-05');

describe('cycleSpending', () => {
  it('compares the current cycle with the same number of days of the last', () => {
    expect(cycleSpending(cyclesOf(SPEC), { index: 2, today })).toMatchObject({
      total: 670,
      change: 10,
      oneOff: 70,
      oneOffChange: 10,
      recurring: 600,
      recurringCount: 1,
      yearly: 0,
      // Without the car insurance
      usual: { amount: 684, spent: 670 },
      daysLeft: 26,
      notCounted: '£50.00 into savings'
    });
  });

  it('counts yearly payments in the cycle they were paid, and not against the usual', () => {
    expect(cycleSpending(cyclesOf(SPEC), { index: 1, today })).toMatchObject({
      total: 779,
      oneOff: 84,
      recurring: 695,
      yearly: 95,
      yearlyOnly: true,
      usual: { amount: 684, spent: 684 },
      daysLeft: 0,
      notCounted: '£50.00 into savings · £18.00 money in',
      // History starts partway through the one before
      before: null,
      change: null
    });
  });

  it('compares a finished cycle with the whole of the one before', () => {
    const cycles = cyclesOf([
      cycle('2027-03-01'),
      cycle('2027-02-01', { end: '2027-02-28', payments: [paid('2027-02-02', { amount: 30 })] }),
      cycle('2027-01-01', { end: '2027-01-31', payments: [paid('2027-01-31', { amount: 80 })] })
    ]);
    expect(cycleSpending(cycles, { index: 1, today })).toMatchObject({ total: 30, change: -50 });
  });

  it('compares and averages nothing with the cycle history starts in', () => {
    const view = cycleSpending(cyclesOf(SPEC), { index: 0, today });
    expect(view).toMatchObject({ total: 600, change: null, usual: { amount: 684, spent: null } });
    expect(cycleSpending(cyclesOf(SPEC.slice(2)), { index: 0, today }).usual).toBeNull();
  });

  it('leaves out moves, kept-out payments and amounts that weren’t recorded', () => {
    const cycles = cyclesOf([
      cycle('2027-02-26', {
        payments: [
          paid('2027-03-04', { amount: 5 }),
          paid('2027-03-03', { amount: 7, account: 'work' }),
          recurring('2027-03-02', { amount: 200, paysInto: 'joint' }),
          recurring('2027-03-02', { amount: 40, paysInto: 'work' }),
          // Into an account that has been deleted since
          recurring('2027-03-01', { amount: 30, paysInto: 'gone' }),
          paid('2027-03-01', { amount: 3, account: 'gone', keptOut: true }),
          paid('2027-02-28', { amount: null }),
          recurring('2027-02-27', { amount: 20, estimated: true })
        ]
      })
    ]);
    const view = cycleSpending(cycles, { index: 0, today });
    expect(view.total).toBe(25);
    expect(view.notCounted).toBe(
      '£30.00 into savings · £250.00 not in totals · 1 payment with no amount recorded'
    );
  });

  it('adds the categories up to what was spent, and compares each', () => {
    const view = cycleSpending(
      cyclesOf([
        cycle('2027-02-26', {
          payments: [
            paid('2027-03-04', { amount: 30.1, category: 'GIFTS' }),
            paid('2027-03-03', { amount: 20.2 }),
            paid('2027-03-02', { amount: 5.3 }),
            paid('2027-03-01', { amount: 9, category: 'TRANSPORT' })
          ]
        }),
        cycle('2027-01-29', {
          end: '2027-02-25',
          payments: [
            // After the day the current one has got to
            paid('2027-02-20', { amount: 100, category: 'GIFTS' }),
            paid('2027-02-02', { amount: 40.5 }),
            paid('2027-02-01', { amount: 9, category: 'TRANSPORT' })
          ]
        })
      ]),
      { index: 1, today }
    );
    expect(view.byCategory.reduce((total, item) => total + item.amount, 0)).toBeCloseTo(view.total);
    expect(view.byCategory).toMatchObject([
      { category: 'GIFTS', amount: 30.1, change: 30.1, isNew: false, recent: [100, 30.1] },
      { category: 'GROCERIES', amount: 25.5, change: -15, isNew: false, recent: [40.5, 25.5] },
      { category: 'TRANSPORT', amount: 9, change: 0, isNew: false, recent: [9, 9] }
    ]);
  });
});

describe('the recent cycles', () => {
  // A cycle a month, from January 2026
  const many = cyclesOf(
    Array.from({ length: 9 }, (_, i) => {
      const month = String(9 - i).padStart(2, '0');
      return cycle(`2026-${month}-01`, {
        end: i ? `2026-${month}-28` : null,
        payments: [paid(`2026-${month}-02`, { amount: 100 * (9 - i) })]
      });
    })
  );
  const recentStarts = (index: number) =>
    cycleSpending(many, { index, today: day('2026-09-05') }).recent.map(({ cycle: { start } }) =>
      start.getMonth()
    );

  it('are the latest six, or start with an older one that’s showing', () => {
    expect(recentStarts(8)).toEqual([3, 4, 5, 6, 7, 8]);
    expect(recentStarts(3)).toEqual([3, 4, 5, 6, 7, 8]);
    expect(recentStarts(1)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('average the last six finished ones', () => {
    // March to August
    expect(usualCycle(many)).toBe(550);
  });
});

describe('runningTotals', () => {
  it('adds up by day, as far as today or to the end of a finished cycle', () => {
    const [, last, current] = cyclesOf(SPEC);
    expect(runningTotals(current, today)).toEqual([0, 0, 0, 70, 70, 70, 670, 670]);
    const finished = runningTotals(last, today);
    expect(finished).toHaveLength(28);
    expect(finished.at(-1)).toBe(779);
  });
});

describe('listPayments', () => {
  const list = (options: Partial<Parameters<typeof listPayments>[1]>) =>
    listPayments(cyclesOf(SPEC), {
      index: 2,
      scope: 'cycle',
      query: '',
      category: 'ALL',
      ...options
    });

  it('lists a cycle’s payments or every one, newest first', () => {
    expect(list({})).toHaveLength(3);
    const all = list({ scope: 'all' });
    expect(all).toHaveLength(10);
    expect(all.map(({ date }) => date.getTime())).toEqual(
      all.map(({ date }) => date.getTime()).toSorted((a, b) => b - a)
    );
  });

  it('narrows by category and search together', () => {
    expect(list({ scope: 'all', category: 'GROCERIES' })).toHaveLength(3);
    expect(list({ scope: 'all', query: ' entertain' })).toHaveLength(1);
    expect(list({ scope: 'all', query: 'tesco', category: 'BILLS' })).toHaveLength(0);
  });
});

describe('rangeText', () => {
  it('gives the year once it could be taken for this year’s', () => {
    const range = { start: day('2026-01-30'), end: day('2026-02-26') };
    expect(rangeText(range, day('2026-04-01'))).toBe('30 Jan – 26 Feb');
    expect(rangeText(range, day('2027-02-01'))).toBe('30 Jan – 26 Feb 2026');
  });
});
