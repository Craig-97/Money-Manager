import { describe, expect, it } from 'vitest';
import { Account } from '~/lib/accounts';
import { PaydayConfig } from '~/lib/dates';
import { toPayments } from '~/lib/payments';
import {
  accountMoves,
  balanceParts,
  dueSinceDetail,
  dueSinceOf,
  leftOverDetail,
  leftOverNote,
  leftOverOf,
  movedInto,
  needsNewCycle,
  otherAccountLine,
  overdueOneOffs,
  paydaysSince,
  startedText,
  suggestedBalance
} from './paydayCheck';
import { oneOffFields, recurringFields } from '~/test/builders';
import { apiDate, day } from '~/test/dates';

const NO_HOLIDAYS = new Set<string>();

// Payday was Fri 30 Oct 2026, and the prompt is open the day after
const today = day('2026-10-31');
const cycle = {
  start: day('2026-10-30'),
  end: day('2026-11-27'),
  endUsual: day('2026-11-27'),
  isPayday: false
};

const payments = toPayments(
  {
    recurringPayments: [
      // Never marked paid for Mon 26 Oct
      recurringFields({
        name: 'Netflix',
        firstPaymentDate: apiDate('2026-01-26'),
        nextDueDate: apiDate('2026-10-26')
      }),
      recurringFields({
        name: 'Card',
        amount: 150,
        category: 'FINANCES',
        firstPaymentDate: apiDate('2026-01-27'),
        nextDueDate: apiDate('2026-10-27'),
        debt: {
          __typename: 'Debt',
          balance: 2340,
          startingBalance: 3500,
          apr: 24.9,
          balanceUpdatedAt: null,
          paidOffThisCycle: 0,
          accrued: 0,
          accruedTo: null,
          rateEndsOn: null
        }
      }),
      // Due on payday
      recurringFields({
        name: 'Gym',
        amount: 35,
        firstPaymentDate: apiDate('2026-01-30'),
        nextDueDate: apiDate('2026-10-30')
      })
    ],
    oneOffPayments: []
  },
  { today, holidays: NO_HOLIDAYS }
);

describe('the payday check', () => {
  const leftOver = leftOverOf(payments, cycle);

  it('finds last cycle’s left-over payments, and payments due since payday', () => {
    expect(leftOver.map(item => item.payment.name)).toEqual(['Netflix', 'Card']);
    expect(
      dueSinceOf(payments, { cycle, today, stillDue: new Set() }).map(item => item.payment.name)
    ).toEqual(['Gym']);
  });

  it('takes only what a debt’s last payment needs off the suggested balance', () => {
    const [, card] = leftOver;
    // £40 left on the card at 24.9% since 27 Sep: £40.82 with a month's interest, not £150
    const lastPayment = {
      ...card,
      payment: { ...card.payment, debt: { ...card.payment.debt!, balance: 40 } }
    };
    expect(
      suggestedBalance({
        bankBalance: 1000,
        income: 0,
        leftOver: [lastPayment],
        outcomes: {},
        goneOut: []
      })
    ).toBe(959.18);
  });

  it('suggests the balance less what went out, adding back what didn’t', () => {
    const gym = dueSinceOf(payments, { cycle, today, stillDue: new Set() });
    // £1,000 + £3,600, less Netflix (£20), the card (£150) and the gym (£35)
    expect(
      suggestedBalance({ bankBalance: 1000, income: 3600, leftOver, outcomes: {}, goneOut: gym })
    ).toBe(4395);
    // The card didn't go out, and the gym isn't ticked
    expect(
      suggestedBalance({
        bankBalance: 1000,
        income: 3600,
        leftOver,
        outcomes: { card: 'SKIPPED' },
        goneOut: []
      })
    ).toBe(4580);
  });

  it('says only what else happens: a debt paid down after interest, or when it’s next due', () => {
    const [netflix, card] = leftOver;
    expect(leftOverNote(netflix, { outcome: 'PAID', cycle, today })).toBeNull();
    // Interest is worked out by the day, as the API records it: 30 days from 27 Sep to 27 Oct at
    // 24.9% is £47.89, not a twelfth of the year (£48.56)
    expect(leftOverNote(card, { outcome: 'PAID', cycle, today })).toBe(
      '£102.11 off what you owe, after £47.89 interest'
    );
    expect(leftOverNote(card, { outcome: 'SKIPPED', cycle, today })).toBe('Next due Fri 27 Nov');
    expect(leftOverNote(card, { outcome: 'DUE', cycle, today })).toBe(
      'Stays due, shown as overdue'
    );
  });

  it('starts from the interest already built up, as the API does', () => {
    const [, card] = leftOver;
    const built = {
      ...card,
      payment: {
        ...card.payment,
        debt: { ...card.payment.debt!, accrued: 10, accruedTo: day('2026-10-17') }
      }
    };
    // £10 built up, then 10 days at £1.59633 a day
    expect(leftOverNote(built, { outcome: 'PAID', cycle, today })).toBe(
      '£124.04 off what you owe, after £25.96 interest'
    );
  });

  it('counts the interest to each date as it was scheduled, before a move off a weekend', () => {
    const [, card] = leftOver;
    // Due on the 25th: Sun 25 Oct goes out on Mon 26 Oct. The API counts to the 25th, 30 days
    // since Fri 25 Sep, not to the 26th
    const sunday = {
      ...card,
      dates: [day('2026-10-26')],
      payment: {
        ...card.payment,
        firstPaymentDate: day('2026-01-25'),
        dueDate: day('2026-10-26'),
        movedFrom: day('2026-10-25'),
        move: { rule: 'NEXT' as const, holidays: NO_HOLIDAYS }
      }
    };
    expect(leftOverNote(sunday, { outcome: 'PAID', cycle, today })).toBe(
      '£102.11 off what you owe, after £47.89 interest'
    );
  });

  it('names the account each goes out of when there’s more than one', () => {
    const [netflix, card] = leftOver;
    const [gym] = dueSinceOf(payments, { cycle, today, stillDue: new Set() });
    expect(leftOverDetail(netflix, { today })).toBe('Monthly · was due Mon 26 Oct');
    expect(leftOverDetail(netflix, { today, fromName: 'Everyday' })).toBe(
      'From Everyday · was due Mon 26 Oct'
    );
    expect(leftOverDetail(card, { today, fromName: 'Everyday' })).toBe(
      'Debt · from Everyday · was due Tue 27 Oct'
    );
    expect(dueSinceDetail(gym, { today, fromName: 'Everyday', intoName: 'Joint bills' })).toBe(
      'From Everyday into Joint bills · due Fri 30 Oct'
    );
  });

  it('splits the suggestion into the parts that add up to it', () => {
    const goneOut = dueSinceOf(payments, { cycle, today, stillDue: new Set() });
    const outcomes = { card: 'SKIPPED' as const };
    const parts = balanceParts({
      bankBalance: 1000,
      leftOver,
      outcomes,
      goneOut,
      intoNameOf: payment => (payment.name === 'Gym' ? 'Joint bills' : null)
    });
    // Both left-overs taken off first, then the card added back
    expect(parts).toEqual({
      start: 830,
      changes: [
        { amount: -35, label: 'to Joint bills' },
        { amount: 150, label: 'not gone out' }
      ]
    });
    const total = parts.changes.reduce((sum, change) => sum + change.amount, parts.start + 3600);
    expect(total).toBe(
      suggestedBalance({ bankBalance: 1000, income: 3600, leftOver, outcomes, goneOut })
    );
  });
});

describe('starting the cycle', () => {
  const account = (overrides: Partial<Account> & { id: string }): Account => ({
    name: overrides.id,
    kind: 'SAVINGS',
    balance: 1000,
    counts: false,
    paidInto: false,
    interest: null,
    purpose: null,
    iconUrl: null,
    balanceUpdatedAt: day('2026-10-28'),
    balanceTypedInAt: day('2026-10-28'),
    ...overrides
  });
  const current = account({ id: 'current', kind: 'SPENDING', paidInto: true });
  const joint = account({ id: 'joint', kind: 'SPENDING' });
  const isa = account({ id: 'isa' });

  it('is due once payday is after the last cycle was started', () => {
    expect(needsNewCycle(cycle, apiDate('2026-09-30'))).toBe(true);
    expect(needsNewCycle(cycle, apiDate('2026-10-30'))).toBe(false);
    expect(needsNewCycle(cycle, null)).toBe(true);
  });

  it('counts every payday missed since the last start, and one otherwise', () => {
    const payday = { frequency: 'MONTHLY', type: 'LAST_DAY' } as PaydayConfig;
    const holidays = NO_HOLIDAYS;
    expect(
      paydaysSince({ cycleStartedOn: apiDate('2026-08-31'), payday }, { cycle, holidays })
    ).toBe(2);
    expect(
      paydaysSince({ cycleStartedOn: apiDate('2026-09-30'), payday }, { cycle, holidays })
    ).toBe(1);
    expect(paydaysSince({ cycleStartedOn: null, payday }, { cycle, holidays })).toBe(1);
  });

  it('finds one-offs from last cycle still unpaid', () => {
    const [due, paid, later] = toPayments(
      {
        recurringPayments: [],
        oneOffPayments: [
          oneOffFields({ name: 'Boiler', dueDate: apiDate('2026-10-20') }),
          oneOffFields({
            name: 'Tyres',
            dueDate: apiDate('2026-10-21'),
            paidAt: apiDate('2026-10-21')
          }),
          oneOffFields({ name: 'Gift', dueDate: apiDate('2026-10-31') })
        ]
      },
      { today, holidays: NO_HOLIDAYS }
    );
    expect(overdueOneOffs([due, paid, later], cycle)).toEqual([due]);
  });

  it('totals what ticked payments move into each account', () => {
    const [toIsa] = toPayments(
      {
        recurringPayments: [
          recurringFields({
            name: 'Saving',
            amount: 200,
            nextDueDate: apiDate('2026-10-30'),
            firstPaymentDate: apiDate('2026-01-30'),
            paysInto: 'isa'
          })
        ],
        oneOffPayments: []
      },
      { today, holidays: NO_HOLIDAYS }
    );
    const goneOut = [
      { key: 'saving', payment: toIsa, dates: [day('2026-10-30'), day('2026-10-31')] }
    ];
    expect(movedInto(goneOut, () => 'Cash ISA')).toEqual([{ name: 'Cash ISA', amount: 400 }]);
    expect(movedInto(goneOut, () => null)).toEqual([]);

    // Paid out of the joint account into the ISA; what leaves the current account isn't counted
    const fromJoint = { ...toIsa, account: 'joint' } as typeof toIsa;
    const { paidIn, paidOut } = accountMoves(
      [{ key: 'saving', payment: fromJoint, dates: [day('2026-10-30')] }],
      { accounts: [current, joint, isa], paidIntoId: 'current' }
    );
    expect(Object.fromEntries(paidIn)).toEqual({ isa: 200 });
    expect(Object.fromEntries(paidOut)).toEqual({ joint: 200 });
    expect(
      accountMoves([{ key: 'saving', payment: toIsa, dates: [day('2026-10-30')] }], {
        accounts: [current, joint, isa],
        paidIntoId: 'current'
      }).paidOut.size
    ).toBe(0);
  });

  it('says what changed under each other account', () => {
    expect(otherAccountLine(joint, { added: 600, out: 440.02, today })).toEqual({
      text: 'After £440.02 of bills, with the £600.00 top-up',
      stale: false
    });
    expect(otherAccountLine(joint, { added: 0, out: 440.02, today }).text).toBe(
      'After £440.02 of bills · updated 3 days ago'
    );
    expect(otherAccountLine(isa, { added: 200, out: 0, today }).text).toBe(
      'Includes £200.00 paid in'
    );
    // Only how long ago it was updated, and long enough to be amber
    const old = account({ id: 'old', balanceUpdatedAt: day('2026-09-01') });
    expect(otherAccountLine(old, { added: 0, out: 0, today })).toEqual({
      text: 'Updated 2 months ago',
      stale: true
    });
  });

  it('sums up what starting the cycle did', () => {
    expect(
      startedText({
        paid: ['Netflix', 'Gym'],
        skipped: ['Card'],
        moved: [
          { amount: 600, name: 'Joint bills', spending: true },
          { amount: 200, name: 'Cash ISA', spending: false }
        ],
        updated: ['Savings']
      })
    ).toBe(
      'Netflix and Gym were recorded as paid. Card was recorded as skipped. £600.00 moved to Joint bills. £200.00 added to Cash ISA. Savings was updated.'
    );
    expect(startedText({ paid: [], skipped: [], moved: [], updated: [] })).toBe('');
  });
});
