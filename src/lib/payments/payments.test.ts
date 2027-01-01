import { describe, expect, it } from 'vitest';
import { RecurringPaymentFieldsFragment } from '~/graphql/generated';
import { toIsoDate } from '../dates';
import { cycleStatus, datesDue, isDueToday, paymentChoices } from './cycle';
import { dueInfo } from './due';
import { scheduleText } from './labels';
import { forFreeToSpend, notInTotals, RecurringPayment, toPayments } from './payments';
import { nextOccurrence, occurrence, occurrencesBetween } from './recurrence';
import { cycleDays, summarise } from './summary';
import { oneOffFields, recurringFields, recurringPayment } from '~/test/builders';
import { apiDate, day, TODAY } from '~/test/dates';

const NO_HOLIDAYS = new Set<string>();
// This file's payments are £10 unless a test says otherwise
const recurring = (overrides: Parameters<typeof recurringFields>[0]) =>
  recurringFields({ amount: 10, ...overrides });
const oneOff = (overrides: Parameters<typeof oneOffFields>[0]) =>
  oneOffFields({ amount: 10, ...overrides });

type CycleRecord = RecurringPaymentFieldsFragment['thisCycle'][number];
let records = 0;
const record = (kind: 'PAID' | 'SKIPPED', dates: string[]): CycleRecord => ({
  __typename: 'PaymentRecord',
  id: `record-${++records}`,
  kind,
  dates: dates.map(apiDate),
  balanceChange: kind === 'PAID' ? -10 : 0
});
const paid = (...dates: string[]) => record('PAID', dates);
const skipped = (...dates: string[]) => record('SKIPPED', dates);

// The design's example: today Fri 2 Oct 2026, paid on the last Friday of the month
const cycle = {
  start: day('2026-09-25'),
  end: day('2026-10-30'),
  endUsual: day('2026-10-30'),
  isPayday: false
};

const designPayments = toPayments(
  {
    recurringPayments: [
      recurring({ name: 'Netflix', amount: 20, nextDueDate: apiDate('2026-10-02') }),
      recurring({
        name: 'Mortgage',
        amount: 750,
        category: 'BILLS',
        firstPaymentDate: apiDate('2026-01-28'),
        nextDueDate: apiDate('2026-10-28')
      }),
      recurring({
        name: 'Prime',
        amount: 95,
        frequency: 'ANNUALLY',
        firstPaymentDate: apiDate('2025-07-01'),
        nextDueDate: apiDate('2027-07-01')
      })
    ],
    oneOffPayments: [
      oneOff({ name: 'Shopping', amount: 10, type: 'INCOME' }),
      oneOff({ name: 'Birthday', amount: 75, category: 'GIFTS', dueDate: apiDate('2026-10-20') })
    ]
  },
  { today: TODAY, holidays: NO_HOLIDAYS }
);

describe('recurrence', () => {
  it('keeps the day of the month, using the end of shorter months', () => {
    expect(
      toIsoDate(occurrence({ firstPaymentDate: day('2026-01-31'), frequency: 'MONTHLY' }, 1))
    ).toBe('2026-02-28');
    expect(
      toIsoDate(occurrence({ firstPaymentDate: day('2026-01-31'), frequency: 'MONTHLY' }, 2))
    ).toBe('2026-03-31');
  });

  it('finds the next date on or after a day, stopping at the last payment', () => {
    const schedule = { firstPaymentDate: day('2026-01-15'), frequency: 'MONTHLY' as const };
    expect(toIsoDate(nextOccurrence(schedule, day('2026-10-16'))!)).toBe('2026-11-15');
    expect(
      nextOccurrence({ ...schedule, lastPaymentDate: day('2026-10-15') }, day('2026-10-16'))
    ).toBeNull();
  });

  it('has no due date once the API says it has ended', () => {
    const [netflix] = toPayments(
      { recurringPayments: [recurring({ name: 'Netflix', nextDueDate: null })] },
      { today: day('2026-10-03'), holidays: NO_HOLIDAYS }
    );
    expect(netflix.dueDate).toBeNull();
  });
});

// 2026-10-24 and 2026-11-14 are Saturdays; 2026-12-25 is Christmas Day, a Friday
describe('dates on a weekend or bank holiday', () => {
  const christmas = new Set(['2026-12-25', '2026-12-28']);
  const insurance = (overrides: Partial<RecurringPaymentFieldsFragment> = {}) =>
    recurring({
      name: 'Insurance',
      firstPaymentDate: apiDate('2026-01-24'),
      nextDueDate: apiDate('2026-10-24'),
      nonWorkingDay: null,
      ...overrides
    });

  it('go out the next working day unless the budget says otherwise', () => {
    const [moved] = toPayments(
      { recurringPayments: [insurance()] },
      { today: TODAY, holidays: NO_HOLIDAYS }
    );
    expect(toIsoDate(moved.dueDate!)).toBe('2026-10-26');
    expect(moved.kind === 'recurring' && toIsoDate(moved.movedFrom!)).toBe('2026-10-24');

    const [before] = toPayments(
      { recurringPayments: [insurance()], nonWorkingDay: 'BEFORE' },
      { today: TODAY, holidays: NO_HOLIDAYS }
    );
    expect(toIsoDate(before.dueDate!)).toBe('2026-10-23');
  });

  it("follow the payment's own choice over the budget's", () => {
    const [onDay] = toPayments(
      { recurringPayments: [insurance({ nonWorkingDay: 'ON_DAY' })], nonWorkingDay: 'BEFORE' },
      { today: TODAY, holidays: NO_HOLIDAYS }
    );
    expect(toIsoDate(onDay.dueDate!)).toBe('2026-10-24');
    expect(onDay.kind === 'recurring' && onDay.movedFrom).toBeNull();
  });

  it('skip bank holidays too, with the reason under the date', () => {
    const [moved] = toPayments(
      {
        recurringPayments: [
          insurance({ firstPaymentDate: apiDate('2026-01-25'), nextDueDate: apiDate('2026-12-25') })
        ]
      },
      { today: day('2026-12-01'), holidays: christmas }
    );
    // Christmas, the weekend, then the Boxing Day holiday on Monday
    expect(toIsoDate(moved.dueDate!)).toBe('2026-12-29');
    const due = dueInfo(moved, { today: day('2026-12-01'), cycle });
    expect(due.moved).toEqual({
      label: 'Moved from Fri 25 Dec',
      short: 'Moved from Fri 25',
      reason: 'Fri 25 Dec is a bank holiday',
      outcome: 'So it goes out the next working day, Tue 29 Dec'
    });
  });

  it('count in the cycle they go out in, even when moved back from after it', () => {
    // A weekly payment on Saturdays, going out the Friday before
    const schedule = {
      firstPaymentDate: day('2026-10-03'),
      frequency: 'WEEKLY' as const,
      move: { rule: 'BEFORE' as const, holidays: NO_HOLIDAYS }
    };
    expect(
      occurrencesBetween(schedule, { from: day('2026-10-05'), to: day('2026-10-16') }).map(
        toIsoDate
      )
    ).toEqual(['2026-10-09', '2026-10-16']);
    expect(toIsoDate(nextOccurrence(schedule, day('2026-10-10'))!)).toBe('2026-10-16');
  });
});

describe('summarise with a debt in its last cycle', () => {
  // £100 a month on a card with £30 left at 12%, due on the 20th: the interest is £0.30 for the
  // month, so the payment takes £30.30, not £100
  const card = (balance: number) =>
    recurringPayment({
      id: 'Card',
      amount: 100,
      dueDate: day('2026-10-20'),
      debt: {
        balance,
        startingBalance: 1000,
        apr: 12,
        balanceUpdatedAt: day('2026-09-20'),
        paidOffThisCycle: 0,
        accrued: 0,
        accruedTo: day('2026-09-20'),
        rateEndsOn: null
      }
    });
  const net = (balance: number) =>
    summarise({
      payments: [card(balance)],
      bankBalance: 1000,
      monthlyIncome: 0,
      cycle,
      today: TODAY
    }).upcomingNet;

  it('counts what the payment will take rather than its full amount', () => {
    expect(net(30)).toBe(-30.3);
  });

  it('still counts the full amount while more than that is owed', () => {
    expect(net(500)).toBe(-100);
  });
});

describe('what the totals count', () => {
  const accounts = [
    { id: 'current', name: 'Current account', counts: true },
    { id: 'joint', name: 'Joint bills', counts: true },
    { id: 'holiday', name: 'Holiday spending', counts: false },
    { id: 'isa', name: 'Cash ISA', counts: false }
  ];
  const nextDueDate = apiDate('2026-10-09');
  const payments = toPayments(
    {
      accounts,
      recurringPayments: [
        recurring({ name: 'Rent', amount: 500, nextDueDate }),
        recurring({ name: 'Energy', amount: 120, account: 'joint', nextDueDate }),
        recurring({ name: 'Old', amount: 30, account: 'deleted', nextDueDate }),
        recurring({ name: 'Into ISA', amount: 250, paysInto: 'isa', nextDueDate }),
        recurring({ name: 'Into joint', amount: 600, paysInto: 'joint', nextDueDate }),
        recurring({ name: 'Travel pass', amount: 40, account: 'holiday', nextDueDate })
      ],
      oneOffPayments: [
        oneOff({ name: 'Hotel', amount: 220, account: 'holiday' }),
        oneOff({
          name: 'Flights',
          amount: 300,
          account: 'holiday',
          dueDate: apiDate('2026-11-20')
        }),
        oneOff({ name: 'Refund', amount: 80, type: 'INCOME', account: 'isa' }),
        oneOff({ name: 'Birthday', amount: 75 })
      ]
    },
    { today: TODAY, holidays: NO_HOLIDAYS }
  );
  const counted = forFreeToSpend(payments);

  it('leaves out moves between accounts that count, and payments from ones kept out', () => {
    expect(counted.map(payment => payment.name)).toEqual([
      'Rent',
      'Energy',
      // Its account is gone, so it goes out of where pay lands
      'Old',
      'Into ISA',
      'Birthday'
    ]);
    expect(payments.filter(payment => notInTotals(payment)).map(payment => payment.name)).toEqual([
      'Into joint',
      'Travel pass',
      'Hotel',
      'Flights',
      'Refund'
    ]);
  });

  it('keeps a kept-out account’s payments off free to spend and the monthly total', () => {
    const result = summarise({
      payments: counted,
      bankBalance: 2000,
      monthlyIncome: 3000,
      cycle,
      today: TODAY
    });
    // Rent, Energy, Old, the ISA and Birthday
    expect(result.freeToSpend).toBe(2000 - 500 - 120 - 30 - 250 - 75);
    expect(result.monthlyRecurring).toBe(900);
    expect(result.laterNet).toBe(0);
  });

  it('colours a day on the cycle bar only by the payments the totals count', () => {
    // All due on Fri 9 Oct, two weeks into the cycle
    const kindWith = (...names: string[]) =>
      cycleDays(cycle, {
        today: TODAY,
        payments: payments.filter(payment => names.includes(payment.name))
      })[14].kind;
    expect(kindWith('Travel pass')).toBe('move');
    expect(kindWith('Travel pass', 'Into joint')).toBe('move');
    expect(kindWith('Travel pass', 'Rent')).toBe('expense');
  });
});

describe('summarise', () => {
  const summary = summarise({
    payments: designPayments,
    bankBalance: 10000,
    monthlyIncome: 3600,
    cycle,
    today: TODAY
  });

  it('matches the design: free to spend is the balance less what is due before payday', () => {
    expect(summary.upcomingNet).toBe(-835);
    expect(summary.freeToSpend).toBe(9165);
    expect(summary.onPayday).toBe(12765);
    expect(summary.unpaidCount).toBe(4);
  });

  it('splits income between recurring payments and the rest, keeping yearly ones apart', () => {
    expect(summary.monthlyRecurring).toBe(770);
    expect(summary.annualRecurring).toBe(95);
    expect(summary.discretionary).toBe(2830);
    expect(summary.afterRecurring).toBe(11995);
    expect(summary.recurringShare).toBeCloseTo(21.39, 2);
  });

  it('takes recurring income off the recurring total, as v1 did', () => {
    const withIncome = summarise({
      payments: [
        ...designPayments,
        ...toPayments(
          {
            recurringPayments: [
              recurring({
                name: 'Rent from lodger',
                amount: 300,
                type: 'INCOME',
                nextDueDate: apiDate('2026-11-05')
              })
            ]
          },
          { today: TODAY, holidays: NO_HOLIDAYS }
        )
      ],
      bankBalance: 10000,
      monthlyIncome: 3600,
      cycle,
      today: TODAY
    });
    expect(withIncome.monthlyRecurring).toBe(470);
    expect(withIncome.afterRecurring).toBe(12295);
    expect(withIncome.discretionary).toBe(3130);
  });

  it('keeps quarterly payments with the yearly ones, at four a year', () => {
    const withQuarterly = summarise({
      payments: [
        ...designPayments,
        ...toPayments(
          {
            recurringPayments: [
              recurring({
                name: 'Water',
                amount: 30,
                frequency: 'QUARTERLY',
                nextDueDate: apiDate('2026-11-05')
              })
            ]
          },
          { today: TODAY, holidays: NO_HOLIDAYS }
        )
      ],
      bankBalance: 10000,
      monthlyIncome: 3600,
      cycle,
      today: TODAY
    });
    expect(withQuarterly.monthlyRecurring).toBe(770);
    expect(withQuarterly.annualRecurring).toBe(215);
    expect(withQuarterly.averagedRecurring).toEqual([]);
  });

  it('finds what is due today', () => {
    const dueToday = designPayments.filter(payment => isDueToday(payment, { cycle, today: TODAY }));
    expect(dueToday.map(payment => payment.name)).toEqual(['Netflix']);
  });

  it('counts each date still to pay before payday, and keeps overdue ones', () => {
    const payments = toPayments(
      {
        recurringPayments: [
          // Paid for 28 Sep, so 5, 12, 19 and 26 Oct are still to pay
          recurring({
            name: 'Cleaner',
            amount: 50,
            frequency: 'WEEKLY',
            firstPaymentDate: apiDate('2026-09-28'),
            nextDueDate: apiDate('2026-10-05'),
            thisCycle: [paid('2026-09-28')]
          }),
          // Paid for this cycle, so next due after payday
          recurring({
            name: 'Gym',
            firstPaymentDate: apiDate('2026-01-10'),
            nextDueDate: apiDate('2026-11-10'),
            thisCycle: [paid('2026-10-10')]
          })
        ],
        oneOffPayments: [oneOff({ name: 'Overdue', dueDate: apiDate('2026-09-01') })]
      },
      { today: TODAY, holidays: NO_HOLIDAYS }
    );
    const result = summarise({
      payments,
      bankBalance: 1000,
      monthlyIncome: 0,
      cycle,
      today: TODAY
    });

    expect(result.inCycle.map(p => p.name)).toEqual(['Cleaner', 'Overdue']);
    expect(result.upcomingNet).toBe(-210);
    expect(result.unpaidCount).toBe(5);
    // Weekly, so the monthly total uses its average: £50 × 52 ÷ 12
    expect(result.averagedRecurring).toEqual([{ name: 'Cleaner', perMonth: -216.67 }]);
  });
});

describe('one-offs due after payday', () => {
  // The cycle ends Friday 30 October, which counts as the next one
  const later = (overrides: Parameters<typeof oneOffFields>[0]) =>
    oneOff({ dueDate: apiDate('2026-11-20'), ...overrides });
  const summariseWith = (
    oneOffPayments: ReturnType<typeof oneOff>[],
    { bankBalance = 1000, today = TODAY, inCycle = cycle } = {}
  ) =>
    summarise({
      payments: toPayments(
        { recurringPayments: [], oneOffPayments },
        { today, holidays: NO_HOLIDAYS }
      ),
      bankBalance,
      monthlyIncome: 2000,
      cycle: inCycle,
      today
    });

  it('come off free to spend now, apart from what is due before payday', () => {
    const result = summariseWith([
      oneOff({ name: 'Birthday', amount: 75, dueDate: apiDate('2026-10-29') }),
      later({ name: 'Gift', amount: 100, dueDate: apiDate('2026-10-30') }),
      later({ name: 'Present', amount: 50.5, dueDate: apiDate('2027-02-15') })
    ]);

    expect(result.unpaidCount).toBe(1);
    expect(result.beforePaydayNet).toBe(-75);
    expect(result.laterCount).toBe(2);
    expect(result.laterNet).toBe(-150.5);
    expect(result.upcomingNet).toBe(-225.5);
    expect(result.freeToSpend).toBe(774.5);
    expect(result.onPayday).toBe(2774.5);
  });

  it('count once, and the same, when their own cycle starts', () => {
    const gift = [later({ name: 'Gift', amount: 100 })];
    const next = summariseWith(gift, {
      today: day('2026-10-30'),
      inCycle: {
        start: day('2026-10-30'),
        end: day('2026-11-27'),
        endUsual: day('2026-11-27'),
        isPayday: true
      }
    });

    expect(summariseWith(gift).freeToSpend).toBe(900);
    expect(next.freeToSpend).toBe(900);
    expect(next.unpaidCount).toBe(1);
    expect(next.laterCount).toBe(0);
  });

  it('leave out money coming in, and ones already paid', () => {
    const result = summariseWith([
      later({ name: 'Refund', amount: 200, type: 'INCOME' }),
      later({ name: 'Paid early', amount: 40, paidAt: apiDate('2026-10-01') })
    ]);

    expect(result.laterCount).toBe(0);
    expect(result.freeToSpend).toBe(1000);
  });

  it('leave recurring payments due after payday alone', () => {
    const payments = toPayments(
      { recurringPayments: [recurring({ name: 'Gym', nextDueDate: apiDate('2026-11-10') })] },
      { today: TODAY, holidays: NO_HOLIDAYS }
    );
    const result = summarise({
      payments,
      bankBalance: 1000,
      monthlyIncome: 0,
      cycle,
      today: TODAY
    });

    expect(result.laterCount).toBe(0);
    expect(result.freeToSpend).toBe(1000);
  });

  it('can use up the balance without making it overdrawn before payday', () => {
    const gift = later({ name: 'Gift', amount: 100 });
    const bill = oneOff({ name: 'Bill', amount: 100 });

    const promised = summariseWith([gift], { bankBalance: 60 });
    expect(promised.freeToSpend).toBe(-40);
    expect(promised.overdrawn).toBe(false);
    expect(summariseWith([bill], { bankBalance: 60 }).overdrawn).toBe(true);

    // Nor on payday, or after the recurring payments
    const big = summariseWith([later({ name: 'Car', amount: 5000 })]);
    expect(big.onPayday).toBe(-2000);
    expect(big.onPaydayOverdrawn).toBe(false);
    expect(big.afterRecurringOverdrawn).toBe(false);
    const spent = summariseWith([oneOff({ name: 'Car', amount: 5000 })]);
    expect(spent.onPaydayOverdrawn).toBe(true);
    expect(spent.afterRecurringOverdrawn).toBe(true);
  });
});

describe('cycleDays', () => {
  it('has a day for each date from the last payday to the next', () => {
    const days = cycleDays(cycle, { today: TODAY, payments: designPayments });

    expect(days).toHaveLength(36);
    expect(days[0]).toMatchObject({ kind: 'past', isLastPayday: true });
    expect(days[7]).toMatchObject({ kind: 'today' });
    expect(days[14].kind).toBe('income'); // Shopping, Fri 9 Oct
    expect(days[25].kind).toBe('expense'); // Birthday, Tue 20 Oct
    expect(days[35].kind).toBe('payday');
  });

  it('runs ghost days on from a payday brought forward to its usual date', () => {
    const early = { ...cycle, end: day('2026-10-23') };
    const days = cycleDays(early, { today: TODAY, payments: designPayments });

    // The new payday is 23 Oct, a week before the usual 30 Oct: six ghost days, then the usual day
    expect(days).toHaveLength(36);
    expect(days[28].kind).toBe('payday');
    expect(days.slice(29, 35).map(item => item.kind)).toEqual(Array(6).fill('ghost'));
    expect(days[35].kind).toBe('ghostPayday');
  });
});

describe('scheduleText', () => {
  it('describes how a payment repeats', () => {
    expect(scheduleText(day('2026-01-02'), { frequency: 'MONTHLY' })).toBe('Monthly on the 2nd');
    expect(scheduleText(TODAY, { frequency: 'WEEKLY' })).toBe('Weekly on Fridays');
    expect(scheduleText(TODAY, { frequency: 'BIWEEKLY', lower: true })).toBe('every other Friday');
    expect(scheduleText(day('2025-07-01'), { frequency: 'ANNUALLY' })).toBe('Annually on 1 Jul');
  });
});

describe('a weekly payment through the cycle', () => {
  // £50 every Monday from 28 Sep; the cycle runs 25 Sep to 30 Oct, so it falls five times
  const cleaner = (nextDueDate: string, thisCycle: CycleRecord[] = []) =>
    toPayments(
      {
        recurringPayments: [
          recurring({
            name: 'Cleaner',
            amount: 50,
            frequency: 'WEEKLY',
            firstPaymentDate: apiDate('2026-09-28'),
            nextDueDate: apiDate(nextDueDate),
            thisCycle
          })
        ]
      },
      { today: TODAY, holidays: NO_HOLIDAYS }
    )[0] as RecurringPayment;

  it('is due on every date left before payday', () => {
    expect(
      datesDue(cleaner('2026-10-12', [paid('2026-09-28', '2026-10-05')]), cycle).map(toIsoDate)
    ).toEqual(['2026-10-12', '2026-10-19', '2026-10-26']);
  });

  it('says how far through the cycle it is', () => {
    expect(cycleStatus(cleaner('2026-09-28'), cycle).label).toBe('Unpaid');
    expect(cycleStatus(cleaner('2026-10-05', [paid('2026-09-28')]), cycle).label).toBe(
      '1 of 5 paid'
    );
    expect(
      cycleStatus(cleaner('2026-10-12', [paid('2026-09-28'), skipped('2026-10-05')]), cycle).label
    ).toBe('1 paid · 1 skipped · 3 left');
    expect(
      cycleStatus(
        cleaner('2026-11-02', [
          paid('2026-09-28'),
          skipped('2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26')
        ]),
        cycle
      )
    ).toEqual({ tone: 'paid', label: 'Done' });
  });

  it('offers to pay or skip the next date by name, or skip the rest of the cycle', () => {
    expect(
      paymentChoices(cleaner('2026-10-05', [paid('2026-09-28')]), { cycle, today: TODAY })
    ).toEqual({
      pay: 'Mark Mon 5 Oct as paid',
      undo: 'Mark Mon 28 Sep as unpaid',
      skipNext: 'Skip Mon 5 Oct',
      skipRest: 'Skip the rest of this cycle (4)'
    });
  });

  it('only offers to undo once every date before payday is dealt with', () => {
    const done = cleaner('2026-11-02', [
      skipped('2026-09-28', '2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26')
    ]);
    expect(paymentChoices(done, { cycle, today: TODAY })).toEqual({
      pay: null,
      undo: 'Undo skipping 5 dates',
      skipNext: null,
      skipRest: null
    });
  });
});

describe('a monthly payment through the cycle', () => {
  const netflix = (nextDueDate: string, thisCycle: CycleRecord[] = []) =>
    toPayments(
      {
        recurringPayments: [
          recurring({ name: 'Netflix', nextDueDate: apiDate(nextDueDate), thisCycle })
        ]
      },
      { today: TODAY, holidays: NO_HOLIDAYS }
    )[0];

  it('keeps the labels it always had', () => {
    expect(paymentChoices(netflix('2026-10-02'), { cycle, today: TODAY })).toEqual({
      pay: 'Mark as paid',
      undo: null,
      skipNext: 'Skip this cycle',
      skipRest: null
    });
    expect(
      paymentChoices(netflix('2026-11-02', [paid('2026-10-02')]), { cycle, today: TODAY })
    ).toMatchObject({
      pay: null,
      undo: 'Mark as unpaid'
    });
  });
});

describe('a payment added partway through a cycle', () => {
  // The cycle runs 25 Sep to 30 Oct and today is 2 Oct
  const added = (fields: Partial<RecurringPaymentFieldsFragment>) =>
    toPayments(
      { recurringPayments: [recurring({ name: 'Added', ...fields })] },
      { today: TODAY, holidays: NO_HOLIDAYS }
    )[0] as RecurringPayment;

  it('counts a date this cycle from before it was added as paid, with nothing to undo', () => {
    // Due on the 1st: 1 Oct had gone by when it was added, so it's next due 1 Nov
    const mortgage = added({
      firstPaymentDate: apiDate('2026-07-01'),
      nextDueDate: apiDate('2026-11-01')
    });
    expect(cycleStatus(mortgage, cycle)).toEqual({ tone: 'paid', label: 'Paid' });
    expect(paymentChoices(mortgage, { cycle, today: TODAY })).toMatchObject({
      pay: null,
      undo: null
    });
  });

  it('counts the weeks already gone as paid', () => {
    const cleaner = added({
      frequency: 'WEEKLY',
      firstPaymentDate: apiDate('2026-09-21'),
      nextDueDate: apiDate('2026-10-05')
    });
    expect(cycleStatus(cleaner, cycle).label).toBe('1 of 5 paid');
  });

  it("says it's not due yet when none of its dates fall in this cycle", () => {
    const gym = added({
      firstPaymentDate: apiDate('2026-11-03'),
      nextDueDate: apiDate('2026-11-03')
    });
    expect(cycleStatus(gym, cycle).label).toBe('Not due yet');
    // It can still be paid ahead
    expect(paymentChoices(gym, { cycle, today: TODAY }).pay).toBe('Mark as paid');
  });
});
