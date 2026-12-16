import { toIsoDate } from './isoDate';

// The API stores calendar dates as midnight UTC and returns them through GraphQL String as epoch
// milliseconds ("1782864000000"). The app works with local Dates at midnight, so the day never
// shifts with the browser's time zone.

/* An API date -> a local Date at midnight on the same calendar day, or null */
export const fromApiDate = (value: string | null | undefined) => {
  if (!value) return null;
  const ms = Number(value);
  const date = Number.isNaN(ms) ? new Date(value) : new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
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
