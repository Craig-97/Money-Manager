import { describe, expect, it } from 'vitest';
import { PaydayConfig, toIsoDate } from '~/lib/dates';
import { getPayCycle } from '~/lib/payday';
import { RecurringPayment } from '~/lib/payments';
import {
  defaultSpend,
  forecastMonths,
  movedTitle,
  project,
  signedMoney,
  spendLimit,
  YearlyPayment
} from './forecastModel';
import { day } from '~/test/dates';

const LAST_FRIDAY: PaydayConfig = {
  frequency: 'MONTHLY',
  type: 'LAST_WEEKDAY',
  weekday: 'FRIDAY'
};

interface Options {
  today?: string;
  payday?: PaydayConfig;
  holidays?: string[];
  payments?: RecurringPayment[];
}

const monthsFor = ({
  today = '2026-10-02',
  payday = LAST_FRIDAY,
  holidays = [],
  payments = []
}: Options = {}) => {
  const given = { today: day(today), holidays: new Set(holidays) };
  return forecastMonths({ ...given, payday, payments, cycle: getPayCycle(payday, given) });
};

const yearly = (due: string, fields: Partial<RecurringPayment> = {}) =>
  ({
    kind: 'recurring',
    name: 'Car insurance',
    type: 'EXPENSE',
    amount: 95,
    frequency: 'ANNUALLY',
    firstPaymentDate: day(due),
    dueDate: day(due),
    lastPaymentDate: null,
    move: null,
    debt: null,
    ...fields
  }) as RecurringPayment;

const yearlyText = ({ name, amount }: YearlyPayment) => `${name} ${signedMoney(amount)}`;

/* "2027-02: Car insurance −£95.00" for each month something falls in */
const falls = (options: Options) =>
  monthsFor(options)
    .filter(month => month.yearly.length)
    .map(({ month, yearly: items }) => `${toIsoDate(month).slice(0, 7)}: ${items.map(yearlyText)}`);

const paydays = (options: Options) =>
  monthsFor(options)
    .slice(0, 4)
    .map(({ month, payday }) => [
      toIsoDate(month).slice(0, 7),
      payday && toIsoDate(payday.date).slice(5)
    ]);

describe('the spend', () => {
  it('starts at the next £500 above recurring payments when the usual one isn’t known', () => {
    expect(defaultSpend(770)).toBe(1000);
    expect(defaultSpend(0)).toBe(500);
    expect(defaultSpend(3200)).toBe(3500);
  });

  it('can go past the income', () => {
    expect(spendLimit({ income: 3600, recurring: 770, spend: 1000 })).toBe(7500);
    expect(spendLimit({ income: 0, recurring: 0, spend: 0 })).toBe(1000);
    expect(spendLimit({ income: 3600, recurring: 770, spend: 9200 })).toBe(9500);
  });
});

describe('the months', () => {
  it('run two years on from this one, with each payday', () => {
    const months = monthsFor();
    expect(months).toHaveLength(25);
    expect(toIsoDate(months[24].month)).toBe('2028-10-01');
    expect(paydays({})).toEqual([
      ['2026-10', '10-30'],
      ['2026-11', '11-27'],
      ['2026-12', '12-25'],
      ['2027-01', '01-29']
    ]);
  });

  it('start from next month once this month’s payday has been', () => {
    expect(paydays({ today: '2026-10-30' })[0]).toEqual(['2026-11', '11-27']);
  });

  it('give pay for the 1st its own month when a weekend brings it forward', () => {
    // 1 August 2027 is a Sunday
    const payday: PaydayConfig = { frequency: 'MONTHLY', type: 'SET_DAY', dayOfMonth: 1 };
    expect(paydays({ today: '2027-07-20', payday })).toEqual([
      ['2027-08', '07-30'],
      ['2027-09', '09-01'],
      ['2027-10', '10-01'],
      ['2027-11', '11-01']
    ]);
    expect(paydays({ today: '2027-07-30', payday })[0]).toEqual(['2027-09', '09-01']);
  });

  it('have the payday closest to a month on for weekly pay', () => {
    const payday: PaydayConfig = { frequency: 'WEEKLY', type: 'SET_WEEKDAY', weekday: 'FRIDAY' };
    expect(paydays({ today: '2026-10-20', payday })).toEqual([
      ['2026-10', '10-23'],
      ['2026-11', '11-20'],
      ['2026-12', '12-25'],
      ['2027-01', '01-22']
    ]);
  });

  it('start at the next payday, however far off, when pay is quarterly', () => {
    const payday: PaydayConfig = {
      frequency: 'QUARTERLY',
      type: 'SET_DAY',
      dayOfMonth: 15,
      firstPayDate: '2026-12-15'
    };
    expect(paydays({ payday })).toEqual([
      ['2026-12', '12-15'],
      ['2027-01', null],
      ['2027-02', null],
      ['2027-03', '03-15']
    ]);
    // Free to spend already runs up to December's payday, so nothing's added before it
    const { atSpend } = project(monthsFor({ payday }), {
      start: 1000,
      income: 2500,
      spend: 1000,
      recurring: 0
    });
    expect(atSpend.slice(0, 2)).toEqual([1000, 2500]);
  });

  it('say when a bank holiday or the person moved the payday', () => {
    const holidays = ['2026-12-25'];
    const december = monthsFor({ holidays })[2].payday!;
    expect(toIsoDate(december.date)).toBe('2026-12-24');
    expect(movedTitle(december)).toBe('Moved from Fri 25 Dec (bank holiday)');
    expect(movedTitle(monthsFor({ holidays })[0].payday!)).toBe('');

    const moved = monthsFor({
      holidays,
      payday: { ...LAST_FRIDAY, overrides: [{ for: '2026-12-24', date: '2026-12-17' }] }
    });
    expect(movedTitle(moved[2].payday!)).toBe('Moved from Thu 24 Dec by you');
    expect(moved[1].payday!.movedBy).toBeNull();
  });

  it('follow a changed schedule from its first payday, and still see bank holidays', () => {
    const payday: PaydayConfig = {
      frequency: 'MONTHLY',
      type: 'SET_DAY',
      dayOfMonth: 15,
      scheduleChange: { on: '2026-12-22', lastPayday: '2026-11-27' }
    };
    const months = monthsFor({ today: '2026-12-22', payday, holidays: ['2027-01-15'] });
    expect(toIsoDate(months[0].month)).toBe('2027-01-01');
    expect(movedTitle(months[0].payday!)).toBe('Moved from Fri 15 Jan (bank holiday)');
    expect(months[1].payday!.movedFrom).toBeNull();
  });
});

describe('quarterly and yearly payments', () => {
  it('come off once in the month they’re due before payday, or the next when it’s been', () => {
    expect(falls({ payments: [yearly('2027-02-10')] })).toEqual([
      '2027-02: Car insurance −£95.00',
      '2028-02: Car insurance −£95.00'
    ]);
    // Payday is 26 February: one due then comes off after it
    expect(falls({ payments: [yearly('2027-02-26')] })[0]).toContain('2027-03');
    expect(falls({ payments: [yearly('2027-02-25')] })[0]).toContain('2027-02');
  });

  it('aren’t taken off twice when due before the next payday, or overdue', () => {
    expect(falls({ payments: [yearly('2026-10-20')] })).toEqual([
      '2027-10: Car insurance −£95.00',
      '2028-10: Car insurance −£95.00'
    ]);
    expect(falls({ payments: [yearly('2026-10-01')] })).toHaveLength(2);
  });

  it('follow their own dates: every quarter, until they stop, and as money in', () => {
    const boiler = yearly('2026-11-10', { name: 'Boiler cover', amount: 84 });
    expect(falls({ payments: [{ ...boiler, frequency: 'QUARTERLY' }] })).toHaveLength(8);
    expect(falls({ payments: [{ ...boiler, lastPaymentDate: day('2027-05-01') }] })).toEqual([
      '2026-11: Boiler cover −£84.00'
    ]);
    expect(falls({ payments: [yearly('2027-03-01', { name: 'Bonus', type: 'INCOME' })] })[0]).toBe(
      '2027-03: Bonus +£95.00'
    );
    // Stopped, and monthly ones are in what's spent each month
    expect(falls({ payments: [yearly('2027-03-01', { dueDate: null })] })).toEqual([]);
    expect(falls({ payments: [yearly('2027-03-01', { frequency: 'MONTHLY' })] })).toEqual([]);
  });

  it('aren’t taken off again when they’ve been paid early', () => {
    // February's was paid in January, so the next one to pay is a year on
    const paidEarly = yearly('2026-02-10', { dueDate: day('2028-02-10') });
    expect(falls({ today: '2027-01-05', payments: [paidEarly] })).toEqual([
      '2028-02: Car insurance −£95.00'
    ]);
  });

  it('come off once each with weekly pay, whichever payday they’re due around', () => {
    const payday: PaydayConfig = { frequency: 'WEEKLY', type: 'SET_WEEKDAY', weekday: 'FRIDAY' };
    // The next payday is 23 October, and December's is the 25th
    const due = (date: string) => falls({ today: '2026-10-20', payday, payments: [yearly(date)] });
    expect(due('2026-10-22')).toHaveLength(1);
    expect(due('2026-10-23')[0]).toContain('2026-11');
    expect(due('2026-12-24')[0]).toContain('2026-12');
    expect(due('2026-12-25')[0]).toContain('2027-01');
  });

  it('take no more than a debt has left', () => {
    const debt = { balance: 250, apr: 0, accrued: 0, accruedTo: null };
    const loan = yearly('2026-10-20', { name: 'Loan', amount: 100, frequency: 'QUARTERLY' });
    // The £100 due this cycle is already off free to spend
    expect(falls({ payments: [{ ...loan, debt } as RecurringPayment] })).toEqual([
      '2027-01: Loan −£100.00',
      '2027-04: Loan −£50.00'
    ]);
  });
});

describe('project', () => {
  // The spec's example: £350 free, £2,500 pay, and car insurance each February
  const months = monthsFor({
    today: '2027-01-01',
    payday: { frequency: 'MONTHLY', type: 'LAST_DAY' },
    payments: [yearly('2027-02-10')]
  });
  const projection = project(months, { start: 350, income: 2500, spend: 1000, recurring: 650 });

  it('adds what’s left each month, less the yearly payments so far', () => {
    expect(projection.net).toBe(1500);
    expect(projection.atSpend[0]).toBe(350);
    expect(projection.atSpend[1]).toBe(1755);
    expect(projection.inAYear).toBe(18255);
    expect(projection.atSpend[23]).toBe(34660);
    expect(projection.recurringOnly[12]).toBe(350 + 1850 * 12 - 95);
  });

  it('gives what the year comes to', () => {
    expect(projection.yearly).toBe(-95);
    expect(projection.savedInAYear).toBe(17905);
    expect(signedMoney(projection.savedInAYear, { whole: true })).toBe('+£17,905');
  });
});
