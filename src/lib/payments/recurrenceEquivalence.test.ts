import { describe, expect, it } from 'vitest';
import { PaymentFrequency } from '~/graphql/generated';
import { addDays, toIsoDate } from '../dates';
import { goesOutOn, MAX_MOVE_DAYS } from './nonWorkingDay';
import { nextOccurrence, occurrence, occurrencesBetween, Schedule } from './recurrence';
import { day } from '~/test/dates';

/*
 * The functions used to step through every date from the first payment on. They now work out where
 * to start, so these copies of the old versions check the answers haven't changed.
 */
const OLD_MAX_OCCURRENCES = 10_000;

const oldOccurrencesBetween = (
  { firstPaymentDate, frequency, lastPaymentDate, move }: Schedule,
  { from, to }: { from: Date; to: Date }
) => {
  const dates: Date[] = [];
  const last = move ? addDays(to, MAX_MOVE_DAYS) : to;
  for (let k = 0; k < OLD_MAX_OCCURRENCES; k++) {
    const scheduled = occurrence({ firstPaymentDate, frequency }, k);
    if (scheduled > last || (lastPaymentDate && scheduled > lastPaymentDate)) break;
    const date = goesOutOn(scheduled, move);
    if (date >= from && date <= to) dates.push(date);
  }
  return dates;
};

const oldNextOccurrence = (schedule: Schedule, from: Date) => {
  for (let k = 0; k < OLD_MAX_OCCURRENCES; k++) {
    const scheduled = occurrence(
      { firstPaymentDate: schedule.firstPaymentDate, frequency: schedule.frequency },
      k
    );
    if (schedule.lastPaymentDate && scheduled > schedule.lastPaymentDate) return null;
    const date = goesOutOn(scheduled, schedule.move);
    if (date >= from) return date;
  }
  return null;
};

const iso = (date: Date | null) => (date ? toIsoDate(date) : null);

const FREQUENCIES: PaymentFrequency[] = [
  'WEEKLY',
  'BIWEEKLY',
  'MONTHLY',
  'QUARTERLY',
  'BIANNUALLY',
  'ANNUALLY'
];

// Month ends, a leap day, weekends, and ordinary days, either side of leap years
const FIRST_DATES = [
  '2023-01-28',
  '2023-01-29',
  '2023-01-30',
  '2023-01-31',
  '2023-08-31',
  '2024-02-29',
  '2024-03-31',
  '2025-12-24',
  '2025-12-31',
  '2026-06-15',
  '2027-11-30',
  '2028-02-28'
];

// No end, an end on one of its dates or between them, and an end before it starts
const LAST_DATES = [null, '2024-02-29', '2025-03-01', '2027-12-31', '2022-01-01'];

const HOLIDAYS = new Set([
  '2023-12-25',
  '2023-12-26',
  '2024-01-01',
  '2024-12-25',
  '2024-12-26',
  '2025-01-01',
  '2025-12-25',
  '2025-12-26',
  '2026-01-01',
  '2026-12-25',
  '2028-01-03'
]);

const MOVES = [
  null,
  { rule: 'NEXT' as const, holidays: HOLIDAYS },
  { rule: 'BEFORE' as const, holidays: HOLIDAYS },
  { rule: 'ON_DAY' as const, holidays: HOLIDAYS }
];

// Before the first date, on it, and through and across leap years, each day for a while
const FROM_DATES = [
  ...Array.from({ length: 60 }, (_, i) => addDays(day('2022-12-01'), i * 6)),
  ...Array.from({ length: 200 }, (_, i) => addDays(day('2023-12-20'), i)),
  ...Array.from({ length: 40 }, (_, i) => addDays(day('2025-01-01'), i * 22)),
  ...Array.from({ length: 70 }, (_, i) => addDays(day('2027-12-20'), i)),
  day('2060-02-29'),
  day('2199-07-31'),
  day('2300-01-01')
];

const RANGES: [string, string][] = [
  ['2022-06-01', '2023-03-01'],
  ['2023-12-20', '2024-01-10'],
  ['2024-02-25', '2024-03-04'],
  ['2024-01-15', '2025-03-15'],
  ['2023-01-31', '2028-03-01'],
  ['2026-12-15', '2026-12-15'],
  ['2027-05-01', '2026-05-01']
];

const schedulesOf = (frequency: PaymentFrequency): Schedule[] =>
  FIRST_DATES.flatMap(first =>
    LAST_DATES.flatMap(last =>
      MOVES.map(move => ({
        firstPaymentDate: day(first),
        frequency,
        lastPaymentDate: last ? day(last) : null,
        move
      }))
    )
  );

const describeSchedule = ({ firstPaymentDate, frequency, lastPaymentDate, move }: Schedule) =>
  `${frequency} from ${iso(firstPaymentDate)} to ${iso(lastPaymentDate ?? null) ?? 'no end'}, ${
    move?.rule ?? 'not moved'
  }`;

describe('working out where to start gives the same dates as stepping from the first', () => {
  // Every schedule is checked, and the ones that differ are listed with the date or range
  it.each(FREQUENCIES)('%s', frequency => {
    const mismatches: string[] = [];
    for (const schedule of schedulesOf(frequency)) {
      const name = describeSchedule(schedule);
      for (const from of FROM_DATES) {
        const got = iso(nextOccurrence(schedule, from));
        const want = iso(oldNextOccurrence(schedule, from));
        if (got !== want) mismatches.push(`${name}: next from ${iso(from)} is ${got}, was ${want}`);
      }
      for (const [from, to] of RANGES) {
        const range = { from: day(from), to: day(to) };
        const got = occurrencesBetween(schedule, range).map(toIsoDate);
        const want = oldOccurrencesBetween(schedule, range).map(toIsoDate);
        if (JSON.stringify(got) !== JSON.stringify(want)) {
          mismatches.push(`${name}: ${from} to ${to} is ${got.join()}, was ${want.join()}`);
        }
      }
    }
    expect(mismatches).toEqual([]);
  });

  it('agrees at the limit of how many dates a payment has', () => {
    const weekly: Schedule = { firstPaymentDate: day('2026-01-05'), frequency: 'WEEKLY' };
    const lastDate = occurrence(weekly, OLD_MAX_OCCURRENCES - 1);
    for (const from of [addDays(lastDate, -1), lastDate, addDays(lastDate, 1)]) {
      expect(iso(nextOccurrence(weekly, from))).toBe(iso(oldNextOccurrence(weekly, from)));
    }
    const range = { from: addDays(lastDate, -30), to: day('9999-12-31') };
    expect(occurrencesBetween(weekly, range).map(toIsoDate)).toEqual(
      oldOccurrencesBetween(weekly, range).map(toIsoDate)
    );
  });

  it('agrees for a day that is not a date', () => {
    const monthly: Schedule = { firstPaymentDate: day('2024-01-31'), frequency: 'MONTHLY' };
    const invalid = new Date('not a date');
    expect(iso(nextOccurrence(monthly, invalid))).toBe(iso(oldNextOccurrence(monthly, invalid)));
    expect(occurrencesBetween(monthly, { from: invalid, to: day('2025-01-01') })).toEqual(
      oldOccurrencesBetween(monthly, { from: invalid, to: day('2025-01-01') })
    );
  });
});

/*
 * Work is counted rather than timed, so a busy machine can't fail it: every date the schedule
 * looks at is checked against the holidays, so those checks are the dates looked at.
 */
describe('a date far from the first', () => {
  const countLooks = (run: (move: NonNullable<Schedule['move']>) => unknown) => {
    let looks = 0;
    const holidays = new Set<string>();
    const has = holidays.has.bind(holidays);
    holidays.has = value => {
      looks++;
      return has(value);
    };
    run({ rule: 'NEXT', holidays });
    return looks;
  };
  const weekly: Schedule = { firstPaymentDate: day('2026-01-05'), frequency: 'WEEKLY' };

  it('is found without stepping through those between', () => {
    const looks = countLooks(move => nextOccurrence({ ...weekly, move }, day('2170-06-15')));
    expect(looks).toBeLessThanOrEqual(5);
  });

  it('lists them with work in line with how many there are', () => {
    let dates: Date[] = [];
    const looks = countLooks(move => {
      dates = occurrencesBetween(
        { ...weekly, move },
        { from: day('2170-01-01'), to: day('2171-01-01') }
      );
    });
    expect(dates.length).toBeGreaterThanOrEqual(52);
    expect(looks).toBeLessThanOrEqual(dates.length + 5);
  });
});
