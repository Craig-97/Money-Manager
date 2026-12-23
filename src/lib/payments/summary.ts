import { addDays, daysBetween, isSameDay, toIsoDate } from '../dates';
import { totalDue } from '../debts/payments';
import { roundPence } from '../format';
import { PayCycle } from '../payday';
import { datesDue, isInCycle, isLaterOneOff } from './cycle';
import { movesTo, Payment, signed } from './payments';
import { isYearly, PER_MONTH, PER_YEAR } from './recurrence';

interface SummaryInput {
  payments: Payment[];
  bankBalance: number;
  monthlyIncome: number;
  cycle: PayCycle;
  today: Date;
}

/* The dashboard's figures, worked out the way the design does */
export const summarise = ({ payments, bankBalance, monthlyIncome, cycle, today }: SummaryInput) => {
  const inCycle = payments.filter(payment => isInCycle(payment, cycle));
  // Every date still to pay counts, so a weekly payment counts each week before payday. A debt's
  // last payment counts for what it will take, which can be less than its amount.
  const dueCount = (payment: Payment) => datesDue(payment, cycle).length;
  const beforePaydayNet = roundPence(
    inCycle.reduce((total, p) => {
      return total + signed(totalDue(p, { dates: datesDue(p, cycle), today }), p.type);
    }, 0)
  );
  // One-offs after payday are already promised, so money out counts now. Money in waits for its own
  // cycle, as it isn't there to spend yet.
  const later = payments.filter(p => p.type === 'EXPENSE' && isLaterOneOff(p, cycle));
  const laterNet = roundPence(later.reduce((total, p) => total + p.signedAmount, 0));
  const upcomingNet = roundPence(beforePaydayNet + laterNet);
  // Recurring money out that is still running. Weekly, fortnightly and monthly payments make the
  // monthly total; quarterly, 6-monthly and yearly ones are kept apart as a yearly total.
  const activeRecurring = payments.filter(
    payment => payment.kind === 'recurring' && payment.dueDate
  );
  let monthlyRecurring = 0;
  let annualRecurring = 0;
  // Weekly and fortnightly payments don't fall the same number of times each month, so they
  // count at their average a month. Negative for money out, like signedAmount.
  const averaged: { name: string; perMonth: number }[] = [];
  for (const payment of activeRecurring) {
    if (payment.kind !== 'recurring') continue;
    if (isYearly(payment.frequency)) {
      annualRecurring -= payment.signedAmount * PER_YEAR[payment.frequency];
      continue;
    }
    monthlyRecurring -= payment.signedAmount * PER_MONTH[payment.frequency];
    if (payment.frequency !== 'MONTHLY') {
      averaged.push({
        name: payment.name,
        perMonth: roundPence(payment.signedAmount * PER_MONTH[payment.frequency])
      });
    }
  }
  monthlyRecurring = roundPence(monthlyRecurring);
  annualRecurring = roundPence(annualRecurring);

  const freeToSpend = roundPence(bankBalance + upcomingNet);
  const onPayday = roundPence(freeToSpend + monthlyIncome);
  const afterRecurring = roundPence(onPayday - monthlyRecurring);
  // Overdrawn is about the account itself, so later one-offs, still in it, are left out
  const isOverdrawn = (amount: number) => roundPence(amount - laterNet) < 0;
  const daysToPayday = Math.max(1, daysBetween(today, cycle.end));
  const recurringShare =
    monthlyIncome > 0 ? Math.min(100, Math.max(0, (monthlyRecurring / monthlyIncome) * 100)) : 100;

  return {
    inCycle,
    unpaidCount: inCycle.reduce((count, p) => count + dueCount(p), 0),
    beforePaydayNet,
    // One-offs due after payday that already come off free to spend
    laterCount: later.length,
    laterNet,
    // Everything taken off the bank balance: what's due before payday, and those later one-offs
    upcomingNet,
    freeToSpend,
    overdrawn: isOverdrawn(freeToSpend),
    perDay: Math.max(0, freeToSpend) / daysToPayday,
    daysToPayday,
    onPayday,
    onPaydayOverdrawn: isOverdrawn(onPayday),
    monthlyRecurring,
    annualRecurring,
    averagedRecurring: averaged,
    afterRecurring,
    afterRecurringOverdrawn: isOverdrawn(afterRecurring),
    discretionary: roundPence(monthlyIncome - monthlyRecurring),
    recurringShare,
    // Every payment due today, as more than one can fall on the same day
    dueToday: inCycle.filter(payment => payment.dueDate && isSameDay(payment.dueDate, today))
  };
};

export type Summary = ReturnType<typeof summarise>;

// 'ghost' days run on from a payday the user brought forward to the date it usually falls
export type CycleDayKind =
  | 'past'
  | 'today'
  | 'income'
  | 'expense'
  // Only money moving between accounts that count, which isn't spent
  | 'move'
  | 'payday'
  | 'future'
  | 'ghost'
  | 'ghostPayday';

export interface CycleDay {
  date: Date;
  kind: CycleDayKind;
  // Payments still to pay that day
  payments: Payment[];
  isLastPayday: boolean;
}

/*
 * A day-by-day view of the cycle for the progress bar, from the last payday to the next. When the
 * next payday has been brought forward, the days up to its usual date follow as ghosts.
 */
export const cycleDays = (
  cycle: PayCycle,
  { today, payments }: { today: Date; payments: Payment[] }
): CycleDay[] => {
  const due = new Map<string, Payment[]>();
  for (const payment of payments) {
    for (const date of datesDue(payment, cycle)) {
      // Anything overdue counts against today
      const key = toIsoDate(date < today ? today : date);
      due.set(key, [...(due.get(key) ?? []), payment]);
    }
  }

  const total = daysBetween(cycle.start, cycle.end);
  const usualTotal = Math.max(total, daysBetween(cycle.start, cycle.endUsual));
  return Array.from({ length: usualTotal + 1 }, (_, index) => {
    const date = addDays(cycle.start, index);
    if (index > total) {
      const kind = index === usualTotal ? 'ghostPayday' : 'ghost';
      return { date, kind, payments: [], isLastPayday: false };
    }
    const dayPayments = due.get(toIsoDate(date)) ?? [];
    // Money moving between accounts that count goes neither out nor in, so it doesn't colour the day
    const counted = dayPayments.filter(p => !movesTo(p));
    const net = counted.reduce((sum, p) => sum + p.signedAmount, 0);

    let kind: CycleDayKind = date < today ? 'past' : isSameDay(date, today) ? 'today' : 'future';
    if (date > today && dayPayments.length) {
      kind = !counted.length ? 'move' : net < 0 ? 'expense' : 'income';
    }
    if (index === total) kind = 'payday';

    return { date, kind, payments: dayPayments, isLastPayday: index === 0 };
  });
};
