import { PaymentFrequency } from '~/graphql/generated';
import { addDays, dayInMonth, daysBetween } from '../dates';
import { DateMove, goesOutOn, MAX_MOVE_DAYS } from './nonWorkingDay';

// The same schedule maths as the API (utils/dates/recurrence.ts), on local dates

const MONTHS_BETWEEN: Partial<Record<PaymentFrequency, number>> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  BIANNUALLY: 6,
  ANNUALLY: 12
};

const DAYS_BETWEEN: Partial<Record<PaymentFrequency, number>> = {
  WEEKLY: 7,
  BIWEEKLY: 14
};

// Enough to cover a weekly payment for well over a century
const MAX_OCCURRENCES = 10_000;

export interface Schedule {
  firstPaymentDate: Date;
  frequency: PaymentFrequency;
  lastPaymentDate?: Date | null;
  // Moves dates off weekends and bank holidays, so they're the days the payment goes out
  move?: DateMove | null;
}

/*
 * The kth date a payment falls on, counting the first as 0. Month-based payments keep the first
 * date's day, moving to the end of shorter months: the 31st falls on 28 Feb, then 31 Mar.
 */
export const occurrence = (
  { firstPaymentDate: first, frequency }: Pick<Schedule, 'firstPaymentDate' | 'frequency'>,
  k: number
) => {
  const days = DAYS_BETWEEN[frequency];
  if (days) return addDays(first, days * k);

  return dayInMonth({
    year: first.getFullYear(),
    month: first.getMonth() + (MONTHS_BETWEEN[frequency] ?? 1) * k,
    day: first.getDate()
  });
};

/*
 * Which occurrence, counting the first as 0, is the first on or after `from`, or MAX_OCCURRENCES
 * when there isn't one that close. The count is worked out from the gap rather than by stepping
 * through every date since the first, then nudged: a month-based date moved to the end of a shorter
 * month can put the estimate one out either way.
 */
const firstOnOrAfter = (schedule: Pick<Schedule, 'firstPaymentDate' | 'frequency'>, from: Date) => {
  const { firstPaymentDate: first, frequency } = schedule;
  const days = DAYS_BETWEEN[frequency];
  const estimate = days
    ? Math.floor(daysBetween(first, from) / days)
    : Math.floor(
        ((from.getFullYear() - first.getFullYear()) * 12 + from.getMonth() - first.getMonth()) /
          (MONTHS_BETWEEN[frequency] ?? 1)
      );
  // An invalid `from` is never reached, as no date is on or after it
  if (!Number.isFinite(estimate)) return MAX_OCCURRENCES;

  let k = Math.min(Math.max(estimate, 0), MAX_OCCURRENCES);
  while (k > 0 && occurrence(schedule, k - 1) >= from) k--;
  while (k < MAX_OCCURRENCES && occurrence(schedule, k) < from) k++;
  return k;
};

/*
 * The first occurrence that can go out on or after `from`. A date moved off a weekend or bank
 * holiday goes out at most MAX_MOVE_DAYS later, so none before that many days back can.
 */
const firstThatCanReach = (schedule: Schedule, from: Date) =>
  firstOnOrAfter(schedule, schedule.move ? addDays(from, -MAX_MOVE_DAYS) : from);

/* Every date the payment goes out on from `from` to `to`, inclusive */
export const occurrencesBetween = (schedule: Schedule, { from, to }: { from: Date; to: Date }) => {
  const { lastPaymentDate, move } = schedule;
  const dates: Date[] = [];
  // A date moved back off a weekend can come from just after `to`
  const last = move ? addDays(to, MAX_MOVE_DAYS) : to;
  for (let k = firstThatCanReach(schedule, from); k < MAX_OCCURRENCES; k++) {
    const scheduled = occurrence(schedule, k);
    if (scheduled > last || (lastPaymentDate && scheduled > lastPaymentDate)) break;
    const date = goesOutOn(scheduled, move);
    if (date >= from && date <= to) dates.push(date);
  }
  return dates;
};

/*
 * The date a payment was scheduled for, given the day it goes out on after moving off a weekend or
 * bank holiday. The API keeps and counts debt interest to scheduled dates. A date that isn't one of
 * the payment's comes back as it is.
 */
export const scheduledFor = (schedule: Schedule, goesOut: Date) => {
  const last = addDays(goesOut, MAX_MOVE_DAYS);
  for (let k = firstThatCanReach(schedule, goesOut); k < MAX_OCCURRENCES; k++) {
    const scheduled = occurrence(schedule, k);
    if (scheduled > last) break;
    if (goesOutOn(scheduled, schedule.move).getTime() === goesOut.getTime()) return scheduled;
  }
  return goesOut;
};

/* The first date the payment goes out on that is on or after `from`, or null once it has ended */
export const nextOccurrence = (schedule: Schedule, from: Date) => {
  for (let k = firstThatCanReach(schedule, from); k < MAX_OCCURRENCES; k++) {
    const scheduled = occurrence(schedule, k);
    if (schedule.lastPaymentDate && scheduled > schedule.lastPaymentDate) return null;
    const date = goesOutOn(scheduled, schedule.move);
    if (date >= from) return date;
  }
  return null;
};

// How many times a month a payment goes out on average, for the monthly totals
export const PER_MONTH: Record<PaymentFrequency, number> = {
  WEEKLY: 52 / 12,
  BIWEEKLY: 26 / 12,
  MONTHLY: 1,
  QUARTERLY: 1 / 3,
  BIANNUALLY: 1 / 6,
  ANNUALLY: 1 / 12
};

/* How many times a year each comes round */
export const PER_YEAR: Record<PaymentFrequency, number> = {
  WEEKLY: 52,
  BIWEEKLY: 26,
  MONTHLY: 12,
  QUARTERLY: 4,
  BIANNUALLY: 2,
  ANNUALLY: 1
};

/* Quarterly, 6-monthly and yearly: kept apart as a yearly total, never averaged into a month */
export const isYearly = (frequency: PaymentFrequency) => PER_YEAR[frequency] < 12;
