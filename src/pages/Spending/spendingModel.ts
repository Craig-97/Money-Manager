import { PaymentCategory } from '~/graphql/generated';
import { sliceColour } from '~/lib/charts';
import { addDays, daysBetween, formatDayMonth } from '~/lib/dates';
import { formatMoney, plural, roundPence } from '~/lib/format';
import { categoryLabel, matchesFilters, PaymentFilters } from '~/lib/payments';
import {
  PaidPayment,
  RECENT_CYCLES,
  SpendingCycle,
  SpendingKind,
  spentIn,
  sum,
  usualCycle,
  withoutYearly
} from '~/lib/spending';

const split = (payments: readonly PaidPayment[]) => {
  const spent = spentIn(payments);
  return {
    total: sum(spent),
    oneOff: sum(spent.filter(payment => payment.kind === 'oneOff')),
    recurring: sum(spent.filter(payment => payment.kind === 'recurring'))
  };
};

/*
 * The payments to compare a cycle with: all of the one before or, while it isn't over, the same
 * number of days of it. Null when there isn't a whole cycle before.
 */
const comparedWith = (
  cycles: readonly SpendingCycle[],
  { index, today }: { index: number; today: Date }
) => {
  const cycle = cycles[index];
  const before = cycles[index - 1];
  if (!before || before.recordedFrom) return null;
  if (!cycle.current) return { cycle: before, payments: before.payments };
  const until = addDays(before.start, daysBetween(cycle.start, today));
  return {
    cycle: before,
    payments: before.payments.filter(payment => payment.date <= until)
  };
};

export interface CategorySpend {
  category: PaymentCategory;
  label: string;
  amount: number;
  // Of everything spent in the cycle, 0 to 1, and its slice of the bar
  share: number;
  colour: string;
  // More or less than the cycle before, or null with nothing to compare with
  change: number | null;
  // Nothing was spent on it in the cycle before
  isNew: boolean;
  // What it came to in each of the recent cycles, oldest first
  recent: number[];
}

/* Spending by category, largest first */
const categorySpend = (
  payments: readonly PaidPayment[],
  { before, recent }: { before: ReturnType<typeof comparedWith>; recent: readonly SpendingCycle[] }
): CategorySpend[] => {
  const spent = spentIn(payments);
  const total = sum(spent);
  const spentOn = (category: PaymentCategory, list: readonly PaidPayment[]) =>
    sum(spentIn(list).filter(payment => payment.category === category));
  const categories = [...new Set(spent.map(payment => payment.category))]
    .map(category => ({ category, amount: spentOn(category, spent) }))
    .sort((a, b) => b.amount - a.amount);
  return categories.map(({ category, amount }, index) => {
    const last = before && spentOn(category, before.payments);
    return {
      category,
      label: categoryLabel(category),
      amount,
      share: total ? amount / total : 0,
      colour: sliceColour(index, categories.length),
      change: last === null ? null : roundPence(amount - last),
      // Not by this point but at all, as a bill can go out a day or two later than it did this time
      isNew: before !== null && !spentOn(category, before.cycle.payments),
      recent: recent.map(cycle => spentOn(category, cycle.payments))
    };
  });
};

/* "Not counted: £250.00 into savings · £18.00 money in", or null when everything was */
const notCounted = (payments: readonly PaidPayment[]) => {
  const of = (kind: SpendingKind) => payments.filter(payment => payment.counts === kind);
  const unknown = of('notRecorded').length;
  const parts = [
    { amount: sum(of('saved')), text: 'into savings' },
    { amount: sum(of('in')), text: 'money in' },
    { amount: sum(of('notInTotals')), text: 'not in totals' }
  ]
    .filter(part => part.amount)
    .map(part => `${formatMoney(part.amount)} ${part.text}`);
  if (unknown) parts.push(`${plural(unknown, 'payment')} with no amount recorded`);
  return parts.length ? parts.join(' · ') : null;
};

/* Everything the page says about one cycle */
export const cycleSpending = (
  cycles: readonly SpendingCycle[],
  { index, today }: { index: number; today: Date }
) => {
  const cycle = cycles[index];
  const before = comparedWith(cycles, { index, today });
  const spent = split(cycle.payments);
  const last = before && split(before.payments);
  const spentPayments = spentIn(cycle.payments);
  const yearly = spentPayments.filter(payment => payment.yearly);
  const usual = usualCycle(cycles);
  // The latest cycles, going further back when one from before them is showing
  const from = Math.max(0, Math.min(index, cycles.length - RECENT_CYCLES));
  const recent = cycles.slice(from, from + RECENT_CYCLES);

  return {
    cycle,
    before: before?.cycle ?? null,
    ...spent,
    // More (or, below zero, less) than the cycle before, by the same point while it isn't over
    change: last && roundPence(spent.total - last.total),
    oneOffChange: last && roundPence(spent.oneOff - last.oneOff),
    recurringCount: spentPayments.filter(payment => payment.kind === 'recurring').length,
    yearly: sum(yearly),
    yearlyOnly: yearly.every(payment => payment.frequency === 'ANNUALLY'),
    // What it's compared with leaves yearly payments out too. Only part of a cycle isn't compared.
    usual:
      usual === null
        ? null
        : { amount: usual, spent: cycle.recordedFrom ? null : withoutYearly(cycle.payments) },
    daysLeft: cycle.current ? daysBetween(today, cycle.end) + 1 : 0,
    notCounted: notCounted(cycle.payments),
    byCategory: categorySpend(cycle.payments, {
      before,
      recent
    }),
    recent: recent.map(item => ({ cycle: item, ...split(item.payments) }))
  };
};

export type CycleSpending = ReturnType<typeof cycleSpending>;

/* What had been spent by the end of each day of a cycle, up to today for the current one */
export const runningTotals = (cycle: SpendingCycle, today: Date) => {
  const last = cycle.current ? today : cycle.end;
  const byDay = new Map<number, number>();
  for (const payment of spentIn(cycle.payments)) {
    const index = daysBetween(cycle.start, payment.date);
    byDay.set(index, (byDay.get(index) ?? 0) + payment.amount);
  }
  let total = 0;
  return Array.from({ length: daysBetween(cycle.start, last) + 1 }, (_, index) => {
    total = roundPence(total + (byDay.get(index) ?? 0));
    return total;
  });
};

export type PaymentScope = 'cycle' | 'all';

/* The payments listed, newest first: a cycle's or every one, narrowed by the search and category */
export const listPayments = (
  cycles: readonly SpendingCycle[],
  { index, scope, ...filters }: PaymentFilters & { index: number; scope: PaymentScope }
) =>
  (scope === 'all'
    ? cycles.toReversed().flatMap(cycle => cycle.payments)
    : cycles[index].payments
  ).filter(payment => matchesFilters(payment, filters));

/* The other one-offs, in any cycle, with a one-off's name, type and category */
export const sameOneOffs = (cycles: readonly SpendingCycle[], payment: PaidPayment) => {
  const nameOf = ({ name }: PaidPayment) => name.trim().toLowerCase();
  if (payment.kind === 'recurring') return [];
  return cycles
    .flatMap(cycle => cycle.payments)
    .filter(
      other =>
        other.id !== payment.id &&
        other.kind === 'oneOff' &&
        other.type === payment.type &&
        other.category === payment.category &&
        nameOf(other) === nameOf(payment)
    );
};

/* "31 Dec – 28 Jan", with the year once that could be taken for this year's */
export const rangeText = ({ start, end }: Pick<SpendingCycle, 'start' | 'end'>, today: Date) => {
  const range = `${formatDayMonth(start)} – ${formatDayMonth(end)}`;
  return daysBetween(end, today) > 300 ? `${range} ${end.getFullYear()}` : range;
};
