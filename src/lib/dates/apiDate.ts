import { toIsoDate } from './isoDate';

// The API sends a calendar day in one of three formats, and the app reads them all so it works
// against either side of the API's move from the first to the second:
//   "1782864000000"             epoch milliseconds, as text: how days were sent before the Date type
//   "2026-06-30"                the API's Date type, a calendar day with no time or zone
//   "2026-06-30T09:15:00.000Z"  the API's DateTime type, an instant (ISO 8601, always UTC)
// The app works with local Dates at midnight, so the day never shifts with the browser's time zone.

const CALENDAR_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const EPOCH_MS = /^-?\d+$/;

/* A local Date at midnight on the UK's calendar day of an instant, or null when it isn't one */
const ukDayOf = (instant: Date) => (Number.isNaN(instant.getTime()) ? null : startOfToday(instant));

/*
 * An API date -> a local Date at midnight on the same calendar day, or null.
 * A plain day is taken as it is. An instant is the UK's day at that moment, which is how the API
 * counts days: a day stored as midnight UTC is the same UK day all year, and a time late in a
 * British Summer Time evening is already the next UK day.
 */
export const fromApiDate = (value: string | null | undefined) => {
  if (!value) return null;

  const day = CALENDAR_DAY.exec(value);
  if (day) {
    const [year, month, date] = day.slice(1).map(Number);
    const local = new Date(year, month - 1, date);
    // 31 February would roll over into March: that isn't a day
    return local.getMonth() === month - 1 && local.getDate() === date ? local : null;
  }

  return ukDayOf(new Date(EPOCH_MS.test(value) ? Number(value) : value));
};

// The API's day is the UK's (Europe/London), whatever the device's time zone, so the app's today is
// too: payments due, overdue, payday and interest all turn over at UK midnight.
const UK_CLOCK = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hourCycle: 'h23'
});

const ukClock = (now: Date) => {
  const parts = Object.fromEntries(
    UK_CLOCK.formatToParts(now).map(({ type, value }) => [type, Number(value)])
  );
  return parts as Record<'year' | 'month' | 'day' | 'hour' | 'minute' | 'second', number>;
};

/* The UK's calendar day at this moment, as a local Date at midnight on the same day */
export const startOfToday = (now = new Date()) => {
  const { year, month, day } = ukClock(now);
  return new Date(year, month - 1, day);
};

/* Milliseconds until the UK's day next changes, never more than an hour so a clock change is caught */
export const msUntilUkMidnight = (now = new Date()) => {
  const { hour, minute, second } = ukClock(now);
  const sinceMidnight = ((hour * 60 + minute) * 60 + second) * 1000 + now.getMilliseconds();
  return Math.min(86_400_000 - sinceMidnight, 3_600_000);
};

/* A local Date at midnight on the same day */
const startOfLocalDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

/* A local Date some number of days later, keeping midnight across clock changes */
export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/* The given day in a month, or its last day when it's shorter: the 31st falls on 30 Sep */
export const dayInMonth = ({ year, month, day }: { year: number; month: number; day: number }) =>
  new Date(year, month, Math.min(day, new Date(year, month + 1, 0).getDate()));

/* Whole days from one local midnight to another */
export const daysBetween = (from: Date, to: Date) =>
  Math.round((startOfLocalDay(to).getTime() - startOfLocalDay(from).getTime()) / 86_400_000);

export const isSameDay = (a: Date, b: Date) => toIsoDate(a) === toIsoDate(b);
