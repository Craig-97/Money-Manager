import { AccountKind, PaymentCategory, PaymentType, SpendingQuery } from '~/graphql/generated';
import { sliceColour } from '~/lib/charts';
import { addDays, daysBetween, formatDayMonth, fromApiDate } from '~/lib/dates';
import { formatMoney, plural, roundPence } from '~/lib/format';
import {
  categoryLabel,
  isInTotals,
  isYearly,
  keptOutOf,
  matchesFilters,
  PaymentAccount,
  PaymentFilters
} from '~/lib/payments';

type ApiCycle = NonNullable<SpendingQuery['budget']>['payCycles'][number];
type ApiPayment = ApiCycle['payments'][number];
type Account = PaymentAccount & { kind: AccountKind };

/*
 * What a payment does to the page's figures. Only "spent" is spending: the rest are listed, and
 * named under the chart.
 */
export type SpendingKind =
  | 'spent'
  // Moved into an account that's kept apart, such as savings
  | 'saved'
  | 'in'
  // Between spending accounts, or from one kept out of free to spend
  | 'notInTotals'
  // Its amount wasn't kept
  | 'notRecorded';

export interface PaidPayment {
  id: string;
  kind: 'recurring' | 'oneOff';
  name: string;
  category: PaymentCategory;
  type: PaymentType;
  // The day it went out
  date: Date;
  // 0 when it wasn't recorded
  amount: number;
  // Its price today, as what was paid wasn't recorded
  estimated: boolean;
  // Paid on top of a debt's usual payments
  overpayment: boolean;
  // Quarterly, 6-monthly or yearly, which the app never averages into a month
  yearly: boolean;
  frequency: ApiPayment['frequency'];
  iconUrl: string | null;
  // The account it used when that's kept out of free to spend, by name while it's still there
  keptOut: string | null;
  // The account it moved money into, while that's still there
  into: { name: string; counts: boolean } | null;
  counts: SpendingKind;
}

/* One pay cycle, its first and last day included */
export interface SpendingCycle {
  start: Date;
  // The day before payday, still to come for the current one
  end: Date;
  current: boolean;
  // The first payment there is, when history starts partway through this cycle. Only part of a
  // cycle, so it's never compared or averaged.
  recordedFrom: Date | null;
  // Newest first
  payments: PaidPayment[];
}

const toPaidPayment = (api: ApiPayment, accounts: readonly Account[]): PaidPayment => {
  const into = accounts.find(account => account.id === api.paysInto);
  const payment = {
    id: api.id,
    kind: api.recurringPaymentId ? ('recurring' as const) : ('oneOff' as const),
    name: api.name,
    category: api.category,
    type: api.type,
    date: fromApiDate(api.date)!,
    amount: api.amount ?? 0,
    estimated: api.estimated,
    overpayment: api.kind === 'OVERPAYMENT',
    yearly: api.frequency !== null && isYearly(api.frequency),
    frequency: api.frequency,
    iconUrl: api.iconUrl,
    keptOut: keptOutOf(api, accounts) ?? (api.keptOut ? 'A deleted account' : null),
    into: into ? { name: into.name, counts: into.counts } : null
  };
  const counts = (): SpendingKind => {
    if (api.amount === null) return 'notRecorded';
    if (!isInTotals(payment) || into?.kind === 'SPENDING') return 'notInTotals';
    // An account deleted since was most likely savings, and the money wasn't spent either way
    if (api.paysInto) return 'saved';
    return payment.type === 'INCOME' ? 'in' : 'spent';
  };
  return { ...payment, counts: counts() };
};

/* The API's pay cycles, oldest first. `payday` is the next one, which the current cycle runs up to. */
export const toCycles = (
  payCycles: readonly ApiCycle[],
  { accounts, payday }: { accounts: readonly Account[]; payday: Date }
): SpendingCycle[] =>
  payCycles
    .map(cycle => ({
      start: fromApiDate(cycle.start)!,
      end: fromApiDate(cycle.end) ?? addDays(payday, -1),
      current: cycle.end === null,
      recordedFrom: fromApiDate(cycle.recordedFrom),
      payments: cycle.payments.map(payment => toPaidPayment(payment, accounts))
    }))
    .toReversed();

export const sum = (payments: readonly PaidPayment[]) =>
  roundPence(payments.reduce((total, payment) => total + payment.amount, 0));

export const spentIn = (payments: readonly PaidPayment[]) =>
  payments.filter(payment => payment.counts === 'spent');

const split = (payments: readonly PaidPayment[]) => {
  const spent = spentIn(payments);
  return {
    total: sum(spent),
    oneOff: sum(spent.filter(payment => payment.kind === 'oneOff')),
    recurring: sum(spent.filter(payment => payment.kind === 'recurring'))
  };
};

// Yearly payments are never averaged in
const withoutYearly = (payments: readonly PaidPayment[]) =>
  sum(spentIn(payments).filter(payment => !payment.yearly));

// How many cycles the chart shows, and the usual one averages
export const RECENT_CYCLES = 6;

/* What a cycle usually comes to: the average of the last few whole ones, or null before there's one */
export const usualCycle = (cycles: readonly SpendingCycle[]) => {
  const whole = cycles
    .filter(cycle => !cycle.current && !cycle.recordedFrom)
    .slice(-RECENT_CYCLES)
    .map(cycle => withoutYearly(cycle.payments));
  return whole.length
    ? roundPence(whole.reduce((total, spent) => total + spent, 0) / whole.length)
    : null;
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
