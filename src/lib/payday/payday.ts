import { PayFrequency, Weekday } from '~/graphql/generated';
import {
  addDays,
  dayInMonth,
  daysBetween,
  fromApiDate,
  isSameDay,
  parseIsoDate,
  PaydayConfig,
  toIsoDate
} from '../dates';

// Bank holidays as 'YYYY-MM-DD', for the region the user picked
export type BankHolidays = ReadonlySet<string>;

export interface PayCycle {
  // The most recent payday, on or before today
  start: Date;
  // The next payday after today
  end: Date;
  // The date `end` would be without a move by the user; the same day when it hasn't been moved
  endUsual: Date;
  // Today is payday
  isPayday: boolean;
}

const MONTHS_BETWEEN: Partial<Record<PayFrequency, number>> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  BIANNUAL: 6,
  ANNUAL: 12
};

const DAYS_BETWEEN: Partial<Record<PayFrequency, number>> = {
  WEEKLY: 7,
  FORTNIGHTLY: 14,
  FOUR_WEEKLY: 28
};

/* How many pay cycles a month has on average. Weeks count at 52 a year, as payments' do. */
export const cyclesPerMonth = (frequency: PayFrequency) => {
  const days = DAYS_BETWEEN[frequency];
  return days ? (52 * 7) / days / 12 : 1 / (MONTHS_BETWEEN[frequency] ?? 1);
};

const WEEKDAY_NUMBER: Record<Weekday, number> = {
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5
};

export const isWorkingDay = (date: Date, holidays: BankHolidays) =>
  date.getDay() !== 0 && date.getDay() !== 6 && !holidays.has(toIsoDate(date));

/* The nearest working day to a date: the one before, as pay arrives, or `later` the one after */
export const toWorkingDay = (
  date: Date,
  { holidays, later = false }: { holidays: BankHolidays; later?: boolean }
) => {
  let day = date;
  while (!isWorkingDay(day, holidays)) day = addDays(day, later ? 1 : -1);
  return day;
};

/* The last given weekday (0 = Sunday) on or before the last day of a month */
const lastWeekdayOf = (lastDay: Date, weekday: number) =>
  addDays(lastDay, -((lastDay.getDay() - weekday + 7) % 7));

/* The payday rule applied to one month, before moving off weekends and bank holidays */
const paydayInMonth = (config: PaydayConfig, { year, month }: { year: number; month: number }) => {
  const lastDay = new Date(year, month + 1, 0);

  switch (config.type) {
    case 'LAST_WEEKDAY':
      return lastWeekdayOf(lastDay, WEEKDAY_NUMBER[config.weekday ?? 'FRIDAY']);
    case 'SET_DAY':
      return dayInMonth({ year, month, day: config.dayOfMonth ?? 1 });
    default:
      return lastDay;
  }
};

interface PaydayRange {
  holidays: BankHolidays;
  from: Date;
  to: Date;
}

/* Paydays for month-based pay, for the months between two dates */
const monthlyPaydays = (config: PaydayConfig, { holidays, from, to }: PaydayRange) => {
  const step = MONTHS_BETWEEN[config.frequency] ?? 1;
  // Quarterly and longer count from the month of the first pay date
  const anchor = (step > 1 && fromApiDate(config.firstPayDate)) || from;
  const anchorIndex = anchor.getFullYear() * 12 + anchor.getMonth();
  const fromIndex = from.getFullYear() * 12 + from.getMonth() - 1;
  const toIndex = to.getFullYear() * 12 + to.getMonth() + 1;

  const paydays: Date[] = [];
  const first = anchorIndex + Math.floor((fromIndex - anchorIndex) / step) * step;
  for (let index = first; index <= toIndex; index += step) {
    paydays.push(
      toWorkingDay(paydayInMonth(config, { year: Math.floor(index / 12), month: index % 12 }), {
        holidays
      })
    );
  }
  return paydays;
};

/* Paydays for week-based pay, counting from the first pay date */
const weeklyPaydays = (config: PaydayConfig, { holidays, from, to }: PaydayRange) => {
  const step = DAYS_BETWEEN[config.frequency] ?? 7;
  let anchor = fromApiDate(config.firstPayDate) ?? from;
  if (config.type === 'SET_WEEKDAY' && config.weekday) {
    const target = WEEKDAY_NUMBER[config.weekday];
    anchor = addDays(anchor, (target - anchor.getDay() + 7) % 7);
  }

  const daysFromAnchor = daysBetween(anchor, from);
  const paydays: Date[] = [];
  for (let k = Math.floor(daysFromAnchor / step) - 1; ; k++) {
    const payday = addDays(anchor, k * step);
    if (payday > addDays(to, step)) break;
    paydays.push(toWorkingDay(payday, { holidays }));
  }
  return paydays;
};

// A payday, and the date the rule gave it when the user has moved it
interface PaydayDate {
  date: Date;
  // The date the rule gave, for a payday the user moved; null otherwise
  usual: Date | null;
}

/* Moves the paydays the user has overridden. An override belongs to the date the rule gave. */
const withOverrides = (paydays: Date[], config: PaydayConfig): PaydayDate[] => {
  const moves = new Map(config.overrides?.map(item => [item.for, item.date]));
  return paydays.map(usual => {
    const moved = parseIsoDate(moves.get(toIsoDate(usual)));
    return moved ? { date: moved, usual } : { date: usual, usual: null };
  });
};

/*
 * Once the schedule has changed, its paydays before the change never came, so they're left out but
 * for the last one the old schedule gave, which the current cycle runs from
 */
const sinceChange = (paydays: PaydayDate[], { scheduleChange }: PaydayConfig): PaydayDate[] => {
  const changedOn = fromApiDate(scheduleChange?.on);
  const lastPayday = fromApiDate(scheduleChange?.lastPayday);
  if (!changedOn || !lastPayday) return paydays;
  return [
    { date: lastPayday, usual: null },
    ...paydays.filter(({ date }) => date >= changedOn && !isSameDay(date, lastPayday))
  ];
};

/* Every payday from a little before `from` to a little after `to`, in order */
export const getPaydayDates = (config: PaydayConfig, range: PaydayRange): PaydayDate[] => {
  const paydays =
    config.frequency in DAYS_BETWEEN ? weeklyPaydays(config, range) : monthlyPaydays(config, range);
  return sinceChange(withOverrides(paydays, config), config).sort(
    (a, b) => a.date.getTime() - b.date.getTime()
  );
};

export const getPaydays = (config: PaydayConfig, range: PaydayRange): Date[] =>
  getPaydayDates(config, range).map(payday => payday.date);

/* The pay cycle today falls in: from the last payday to the next */
export const getPayCycle = (
  config: PaydayConfig,
  { holidays, today }: { holidays: BankHolidays; today: Date }
): PayCycle => {
  const step = (MONTHS_BETWEEN[config.frequency] ?? 1) * 31;
  const paydays = getPaydayDates(config, {
    holidays,
    from: addDays(today, -step),
    to: addDays(today, step)
  });
  const next = paydays.find(payday => payday.date > today);
  const end = next?.date ?? addDays(today, step);
  const start = paydays.findLast(payday => payday.date <= today)?.date ?? today;

  return {
    start,
    end,
    endUsual: next?.usual ?? end,
    isPayday: isSameDay(start, today)
  };
};

/* The next few paydays from a date, with any the user has moved marked */
interface NextPaydays {
  holidays: BankHolidays;
  from: Date;
  count: number;
}

export const getNextPaydayDates = (
  config: PaydayConfig,
  { holidays, from, count }: NextPaydays
) => {
  const step = (MONTHS_BETWEEN[config.frequency] ?? 1) * 31;
  return getPaydayDates(config, { holidays, from, to: addDays(from, step * (count + 1)) })
    .filter(payday => payday.date >= from)
    .slice(0, count);
};

/* The next few paydays from a date, e.g. for setup's "Next payday ... then ..." */
export const getNextPaydays = (config: PaydayConfig, next: NextPaydays) =>
  getNextPaydayDates(config, next).map(payday => payday.date);

/*
 * How many paydays fell after one date, up to and including another: the pay the bank has had
 * since a cycle was last started, when the app wasn't opened for a while
 */
export const countPaydays = (
  config: PaydayConfig,
  { holidays, after, upTo }: { holidays: BankHolidays; after: Date; upTo: Date }
) =>
  upTo <= after
    ? 0
    : getPaydays(config, { holidays, from: after, to: upTo }).filter(
        payday => payday > after && payday <= upTo
      ).length;
