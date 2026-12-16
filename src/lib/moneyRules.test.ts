import { describe, expect, it } from 'vitest';
import {
  NonWorkingDay,
  PayFrequency,
  PaymentFrequency,
  PaydayType,
  Weekday
} from '~/graphql/generated';
import { toIsoDate } from './dates';
import { pendingDebtInterest } from './debts/debts';
import { payTowardsDebt } from './debts/payments';
import { getPaydays } from './payday';
import { goesOutOn } from './payments/nonWorkingDay';
import * as recurrence from './payments/recurrence';
import { nextOccurrence, occurrence, Schedule } from './payments/recurrence';
import { day } from '~/test/dates';
import rules from '~/test/moneyRules.json';

/*
 * The money rules the API also has: when recurring payments fall, how they move off weekends and
 * bank holidays, paydays, and debt interest. The examples are in a file kept identical in both
 * repos (the API has tests/fixtures/moneyRules.json), and each repo runs them through its own
 * code, so the two can't drift apart without a test failing.
 */

// This repo's name in an example's "pendingPr": the example waits for that pull request to merge
const THIS_REPO = 'Money-Manager';

interface Example {
  name: string;
  pendingPr?: string;
}

interface Debt {
  balance: number;
  apr: number;
  accrued: number;
  accruedTo: string;
}

interface Rules {
  holidays: Record<string, string[]>;
  recurrence: {
    occurrences: (Example & { first: string; frequency: PaymentFrequency; expect: string[] })[];
    next: (Example & {
      first: string;
      frequency: PaymentFrequency;
      last?: string;
      from: string;
      expect: string | null;
    })[];
  };
  nonWorkingDay: (Example & {
    rule: NonWorkingDay;
    holidays: string;
    date: string;
    expect: string;
  })[];
  payday: (Example & {
    rule: {
      frequency: PayFrequency;
      type: PaydayType;
      dayOfMonth?: number;
      weekday?: Weekday;
      firstPayDate?: string;
      overrides?: { for: string; date: string }[];
    };
    holidays: string;
    from: string;
    to: string;
    expect: string[];
  })[];
  pendingInterest: (Example & Debt & { today: string; expect: number })[];
  debtPayments: (Example & {
    debt: Debt;
    amount: number;
    dates: string[];
    expect: { interest: number; reduction: number; balanceAfter: number };
  })[];
  debtOnMovedDate: (Example & {
    schedule: {
      first: string;
      frequency: PaymentFrequency;
      rule: NonWorkingDay;
      holidays: string;
    };
    goesOut: string;
    debt: Debt;
    amount: number;
    expect: { scheduled: string; interest: number; reduction: number; balanceAfter: number };
  })[];
}

const { holidays: HOLIDAY_LISTS, ...examples } = rules as unknown as Rules;
const holidaysNamed = (name: string) => new Set(HOLIDAY_LISTS[name]);

// Runs each example, skipping the ones waiting on a pull request to this repo
const eachExample = <T extends Example>(list: T[], run: (example: T) => void) => {
  for (const example of list) {
    if (example.pendingPr?.startsWith(`${THIS_REPO}#`)) {
      it.skip(`${example.name} (waiting for ${example.pendingPr})`);
    } else {
      it(example.name, () => run(example));
    }
  }
};

const iso = (date: Date | null) => (date ? toIsoDate(date) : null);

// What a debt is owed and has built up, as the API sends it
const owed = (debt: Debt) => ({ ...debt, accruedTo: day(debt.accruedTo) });

/*
 * Paying a debt on dates takes the days to count from, as the API does. This is how it's called
 * once the app counts interest by the day (Money-Manager#51); until then the examples that use
 * it wait, so it's only reached by the ones that don't.
 */
type PayOnDates = (
  debt: ReturnType<typeof owed>,
  options: { amount: number; dates: Date[]; since: Date }
) => { interest: number; reduction: number; balanceAfter: number };
const payOnDates = payTowardsDebt as unknown as PayOnDates;

// The scheduled date for the day a payment goes out, added by Money-Manager#51
const scheduledFor = (recurrence as unknown as { scheduledFor: (s: Schedule, d: Date) => Date })
  .scheduledFor;

describe('the money rules shared with the API', () => {
  describe('the dates a recurring payment falls on', () => {
    eachExample(examples.recurrence.occurrences, ({ first, frequency, expect: dates }) => {
      const schedule = { firstPaymentDate: day(first), frequency };
      expect(dates.map((_, k) => iso(occurrence(schedule, k)))).toEqual(dates);
    });
  });

  describe('the next date a recurring payment falls on', () => {
    eachExample(examples.recurrence.next, ({ first, frequency, last, from, expect: date }) => {
      const schedule = {
        firstPaymentDate: day(first),
        frequency,
        lastPaymentDate: last ? day(last) : null
      };
      expect(iso(nextOccurrence(schedule, day(from)))).toBe(date);
    });
  });

  describe('moving a date off a weekend or bank holiday', () => {
    eachExample(examples.nonWorkingDay, ({ rule, holidays, date, expect: goesOut }) => {
      expect(iso(goesOutOn(day(date), { rule, holidays: holidaysNamed(holidays) }))).toBe(goesOut);
    });
  });

  describe('paydays', () => {
    eachExample(examples.payday, ({ rule, holidays, from, to, expect: paydays }) => {
      // The app lists a little either side of the range, which the API leaves out
      const found = getPaydays(rule, {
        holidays: holidaysNamed(holidays),
        from: day(from),
        to: day(to)
      })
        .map(toIsoDate)
        .filter(date => date >= from && date <= to);
      expect([...new Set(found)]).toEqual(paydays);
    });
  });

  describe('interest built up on a debt', () => {
    eachExample(examples.pendingInterest, ({ today, expect: pending, ...debt }) => {
      expect(pendingDebtInterest(owed(debt), day(today))).toBe(pending);
    });
  });

  describe('paying towards a debt', () => {
    eachExample(examples.debtPayments, ({ debt, amount, dates, expect: result }) => {
      const paid = payOnDates(owed(debt), {
        amount,
        dates: dates.map(day),
        since: day(debt.accruedTo)
      });
      expect(paid).toEqual(result);
    });
  });

  describe('paying a debt on a date that was moved off a weekend or bank holiday', () => {
    // The API counts interest to the date a payment was scheduled for, wherever it goes out
    eachExample(examples.debtOnMovedDate, ({ schedule, goesOut, debt, amount, expect: result }) => {
      const move = { rule: schedule.rule, holidays: holidaysNamed(schedule.holidays) };
      const scheduled = scheduledFor(
        { firstPaymentDate: day(schedule.first), frequency: schedule.frequency, move },
        day(goesOut)
      );

      const paid = payOnDates(owed(debt), {
        amount,
        dates: [scheduled],
        since: day(debt.accruedTo)
      });
      expect({ scheduled: iso(scheduled), ...paid }).toEqual(result);
    });
  });
});
