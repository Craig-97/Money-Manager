import { PaymentCategory } from '~/graphql/generated';
import { sliceColour } from '~/lib/charts';
import { addDays, daysBetween } from '~/lib/dates';
import { amountsDue } from '~/lib/debts';
import { formatMoney, joinNames, roundPence } from '~/lib/format';
import { PayCycle } from '~/lib/payday';
import {
  activeRecurringCount,
  categoryLabel,
  datesDue,
  forFreeToSpend,
  isInCycle,
  isInTotals,
  isYearly,
  matchesFilters,
  occurrencesBetween,
  PaymentFilters,
  PaymentSort,
  PER_MONTH,
  PER_YEAR,
  RecurringPayment,
  RenewalChange,
  renewalChangeOf,
  scheduledFor,
  signed,
  sortPayments,
  summarise
} from '~/lib/payments';

export type RecurringTab = 'all' | 'cycle' | 'renewals';

const RECURRING_TABS: { value: RecurringTab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'cycle', label: 'Before payday' },
  { value: 'renewals', label: 'Renewals' }
];

interface RecurringFilters extends PaymentFilters {
  tab: RecurringTab;
}

// Whether a tab lists a payment
const inTab = (
  payment: RecurringPayment,
  { tab, cycle, today }: { tab: RecurringTab; cycle: PayCycle; today: Date }
) =>
  tab === 'all' ||
  (tab === 'cycle' && isInCycle(payment, cycle)) ||
  (tab === 'renewals' && renewalChangeOf(payment, today) !== null);

/* The payments a tab lists, narrowed by the search and category, in the chosen order */
export const filterPayments = (
  payments: RecurringPayment[],
  {
    tab,
    query,
    category,
    cycle,
    today,
    sort
  }: RecurringFilters & { cycle: PayCycle; today: Date; sort: PaymentSort }
) => {
  return sortPayments(
    payments.filter(
      payment =>
        inTab(payment, { tab, cycle, today }) && matchesFilters(payment, { query, category })
    ),
    sort
  );
};

export const tabCounts = (
  payments: RecurringPayment[],
  { cycle, today }: { cycle: PayCycle; today: Date }
): Record<RecurringTab, number> => ({
  all: payments.length,
  cycle: payments.filter(payment => inTab(payment, { tab: 'cycle', cycle, today })).length,
  renewals: payments.filter(payment => inTab(payment, { tab: 'renewals', cycle, today })).length
});

/* The tabs with how many each lists */
export const tabOptions = (counts: Record<RecurringTab, number>) =>
  RECURRING_TABS.map(tab => ({ ...tab, count: counts[tab.value] }));

/*
 * Totals for a list, the way the dashboard counts them: a monthly figure from weekly to monthly
 * payments, "≈" when some count at their average, quarterly and yearly payments as a yearly
 * figure, and what's still to pay before payday counting every date. Negative is money out. Money
 * moving between two accounts that count isn't spent, and one that's kept out pays from its own
 * balance, so they're left out, though they're counted.
 */
export const listTotals = (
  payments: RecurringPayment[],
  { cycle, today }: { cycle: PayCycle; today: Date }
) => {
  const summary = summarise({
    payments: forFreeToSpend(payments),
    bankBalance: 0,
    monthlyIncome: 0,
    cycle,
    today
  });
  return {
    monthly: -summary.monthlyRecurring,
    annual: summary.annualRecurring,
    averaged: summary.averagedRecurring,
    stillToPay: summary.upcomingNet,
    inCycle: summary.inCycle.length,
    count: activeRecurringCount(payments)
  };
};

/* A total with "+" in front when it brings money in, as the dashboard shows it */
export const signedTotal = (net: number) => (net > 0 ? '+' : '') + formatMoney(net);

/* What the By category tile adds up: a year of everything, or a month without the yearly ones */
export type CategoryPeriod = 'year' | 'month';

export const CATEGORY_PERIODS: { value: CategoryPeriod; label: string }[] = [
  { value: 'year', label: 'Year' },
  { value: 'month', label: 'Month' }
];

interface CategoryShare {
  category: PaymentCategory;
  label: string;
  // The category's payments over the period: negative for money out, positive for money in
  amount: number;
  // Of all money out, for the bar; null for money in
  share: number | null;
  // Its slice of the bar, and its icon's; null for money in
  colour: string | null;
}

/*
 * Payments by category, over a year or a month. Money out makes the bar, largest first; categories
 * that bring money in follow, kept out of the bar. The total is what's left after both. A month
 * counts weekly and fortnightly payments at their average and leaves quarterly and yearly ones
 * out, as the summary does, giving what they come to a year on its own.
 */
export const categoryBreakdown = (payments: RecurringPayment[], period: CategoryPeriod) => {
  const byCategory = new Map<PaymentCategory, number>();
  let averaged = false;
  let annual = 0;
  for (const payment of payments) {
    // Ended payments no longer cost anything, and the rest are left out as the totals have them
    if (!payment.dueDate || !isInTotals(payment)) continue;
    if (period === 'month' && isYearly(payment.frequency)) {
      annual -= payment.signedAmount * PER_YEAR[payment.frequency];
      continue;
    }
    if (period === 'month' && payment.frequency !== 'MONTHLY') averaged = true;
    const amount =
      payment.signedAmount * (period === 'year' ? PER_YEAR : PER_MONTH)[payment.frequency];
    byCategory.set(payment.category, (byCategory.get(payment.category) ?? 0) + amount);
  }
  const entries = [...byCategory].map(([category, amount]) => ({ category, amount }));
  const out = entries.filter(entry => entry.amount < 0).sort((a, b) => a.amount - b.amount);
  const into = entries.filter(entry => entry.amount > 0).sort((a, b) => b.amount - a.amount);
  const totalOut = out.reduce((total, entry) => total + entry.amount, 0);

  const items: CategoryShare[] = [
    ...out.map((entry, index) => ({
      ...entry,
      share: entry.amount / totalOut,
      colour: sliceColour(index, out.length)
    })),
    ...into.map(entry => ({ ...entry, share: null, colour: null }))
  ].map(entry => ({ ...entry, label: categoryLabel(entry.category) }));

  return {
    items,
    spending: items.filter(item => item.share !== null),
    net: entries.reduce((total, entry) => total + entry.amount, 0),
    // "≈" when weekly or fortnightly payments count at their average a month
    averaged,
    // Quarterly and yearly money out a month leaves out, as a yearly figure
    annual: roundPence(annual)
  };
};

interface RenewalItem {
  payment: RecurringPayment;
  next: RenewalChange;
}

/* The payments with a renewal or a rate end, soonest first, so one that has gone by leads */
export const upcomingRenewals = (
  payments: RecurringPayment[],
  { today }: { today: Date }
): RenewalItem[] =>
  payments
    .flatMap(payment => {
      const next = renewalChangeOf(payment, today);
      return next ? [{ payment, next }] : [];
    })
    .toSorted((a, b) => a.next.date.getTime() - b.next.date.getTime());

// "Next 7 days": today and the six after it
const WEEK = 7;

export interface DueItem {
  payment: RecurringPayment;
  date: Date;
  days: number;
  // What this date takes or brings in: a debt's last payment is less than its usual amount
  amount: number;
}

/*
 * Every date due from today to six days ahead, past payday too, soonest first. The total is what
 * they come to for free to spend, negative for money out, so it leaves out what the totals do.
 */
export const nextSevenDays = (
  payments: RecurringPayment[],
  { cycle, today }: { cycle: PayCycle; today: Date }
) => {
  const week = { ...cycle, end: addDays(today, WEEK) };
  const items: DueItem[] = payments
    .flatMap(payment => {
      const dates = datesDue(payment, week);
      const amounts = amountsDue(payment, { dates, today });
      return dates.map((date, index) => ({
        payment,
        date,
        days: daysBetween(today, date),
        amount: amounts[index]
      }));
    })
    // A debt cleared by an earlier date has nothing left to pay on this one
    .filter(item => item.days >= 0 && item.amount > 0)
    .toSorted((a, b) => a.date.getTime() - b.date.getTime());
  const counted = items.filter(item => isInTotals(item.payment));
  return {
    items,
    total: roundPence(
      counted.reduce((total, { payment, amount }) => total + signed(amount, payment.type), 0)
    )
  };
};

// How far ahead the biggest month looks: a year on from what's left of this month
const MONTHS_AHEAD = 12;

interface MonthOut {
  // Its first day
  month: Date;
  amount: number;
  // The quarterly and yearly payments in it, by name
  yearly: string[];
}

/*
 * The calendar month with the most still to go out, from this one to the same month next year, or
 * null when nothing goes out. Payments count on the date they're set for: a weekend moving one into
 * the next month would otherwise give one month two of them and the other none.
 */
export const biggestMonthAhead = (payments: RecurringPayment[], today: Date): MonthOut | null => {
  const months: (MonthOut & { yearlyAmount: number })[] = Array.from(
    { length: MONTHS_AHEAD + 1 },
    (_, index) => ({
      month: new Date(today.getFullYear(), today.getMonth() + index, 1),
      amount: 0,
      yearly: [],
      yearlyAmount: 0
    })
  );
  const to = new Date(today.getFullYear(), today.getMonth() + MONTHS_AHEAD + 1, 0);

  for (const payment of forFreeToSpend(payments)) {
    if (payment.type !== 'EXPENSE' || !payment.dueDate) continue;
    const asSet: RecurringPayment = { ...payment, move: { ...payment.move, rule: 'ON_DAY' } };
    const dates = occurrencesBetween(asSet, { from: scheduledFor(payment, payment.dueDate), to });
    const amounts = amountsDue(asSet, { dates, today });
    dates.forEach((date, index) => {
      // One that's overdue is still to go out, so it counts now
      const monthsAhead =
        (date.getFullYear() - today.getFullYear()) * 12 + date.getMonth() - today.getMonth();
      const month = months[Math.max(0, monthsAhead)];
      month.amount += amounts[index];
      if (!isYearly(payment.frequency) || !amounts[index]) return;
      month.yearlyAmount += amounts[index];
      if (!month.yearly.includes(payment.name)) month.yearly.push(payment.name);
    });
  }

  // The same month next year has everything this one started with. While most of its quarterly and
  // yearly money is still to come this month, this month is the one to know about.
  const [thisMonth, nextYear] = [months[0], months[MONTHS_AHEAD]];
  const repeats = thisMonth.yearlyAmount * 2 >= nextYear.yearlyAmount;
  const biggest = (repeats ? months.slice(0, -1) : months).reduce((most, month) =>
    roundPence(month.amount) > roundPence(most.amount) ? month : most
  );
  const { month, yearly } = biggest;
  const amount = roundPence(biggest.amount);
  return amount > 0 ? { month, amount, yearly } : null;
};

// How many payments a month's card names before it counts the rest
const NAMED = 2;

/* "Car tax and Boiler cover", or "Car tax, Boiler cover and 2 more" */
export const namesText = (names: readonly string[]) =>
  joinNames(
    names.length > NAMED ? [...names.slice(0, NAMED), `${names.length - NAMED} more`] : names
  );

/* The next quarterly or yearly payment the yearly total counts */
export const nextYearlyPayment = (payments: RecurringPayment[]) =>
  forFreeToSpend(payments)
    .filter(payment => isYearly(payment.frequency) && payment.dueDate)
    .toSorted((a, b) => a.dueDate!.getTime() - b.dueDate!.getTime())
    .at(0) ?? null;

/* What share of a month's pay goes on recurring payments, or null when there's none to compare */
export const shareOfPay = (monthly: number, income: number) =>
  monthly < 0 && income > 0 ? Math.round((-monthly / income) * 100) : null;
