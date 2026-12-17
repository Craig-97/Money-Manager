import { daysBetween, startOfToday } from '../dates';
import { roundPence } from '../format';
import { Debt, Payment, scheduledFor } from '../payments';
import { debtInterestSince, isDebt } from './debts';

interface PaidOff {
  interest: number;
  // How much less is owed afterwards
  reduction: number;
  balanceAfter: number;
}

/*
 * What paying a debt on its dates does, as the API records it: the interest built up to each date
 * goes on first (what's already counted, then each day since at the APR spread over the year, so
 * what was counted is rounded only here), then the payment comes off, so only the rest reduces
 * what's owed. Several dates are paid in turn. `since` is where counting starts when the debt
 * hasn't said (see debtInterestSince).
 */
export const payTowardsDebt = (
  debt: Pick<Debt, 'balance' | 'apr' | 'accrued' | 'accruedTo'>,
  { amount, dates, since }: { amount: number; dates: readonly Date[]; since: Date }
): PaidOff => {
  let balance = debt.balance;
  let accrued = debt.accrued;
  let countedTo = debt.accruedTo ?? since;
  let interest = 0;
  for (const date of dates) {
    const days = Math.max(0, daysBetween(countedTo, date));
    const added = roundPence(accrued + ((Math.max(0, balance) * debt.apr) / 100 / 365) * days);
    interest += added;
    balance = Math.max(0, roundPence(balance + added - amount));
    accrued = 0;
    if (date > countedTo) countedTo = date;
  }
  return {
    interest: roundPence(interest),
    reduction: roundPence(debt.balance - balance),
    balanceAfter: balance
  };
};

/*
 * What each of a payment's dates will take from the bank when marked paid, in order and never
 * negative. A payment takes its amount, except a debt's, which takes less on the date its balance
 * and interest come to less than that (see payTowardsDebt). `today` is where interest counts from
 * when the debt hasn't said.
 */
export const amountsDue = (
  payment: Payment,
  { dates, today }: { dates: readonly Date[]; today: Date }
): number[] => {
  if (!isDebt(payment)) return dates.map(() => payment.amount);
  // The API counts the interest to each date as scheduled, before any move off a weekend
  const scheduled = dates.map(date => scheduledFor(payment, date));
  const since = debtInterestSince(payment) ?? today;
  // Each date is paid after the ones before it, so its amount is what the dates up to it took
  // beyond what the earlier ones did
  let before = 0;
  return scheduled.map((_, index) => {
    const paidOff = payTowardsDebt(payment.debt, {
      amount: payment.amount,
      dates: scheduled.slice(0, index + 1),
      since
    });
    const total = paidOff.interest + paidOff.reduction;
    const amount = roundPence(total - before);
    before = total;
    return amount;
  });
};

/* What its dates will take from the bank in all: a debt's last payment takes less than its amount */
export const totalDue = (
  payment: Payment,
  { dates, today = startOfToday() }: { dates: readonly Date[]; today?: Date }
) => roundPence(amountsDue(payment, { dates, today }).reduce((total, amount) => total + amount, 0));

/* What its next payment will take from the bank: its amount, or less for a debt's last payment */
export const nextAmountDue = (payment: Payment, today = startOfToday()) =>
  payment.dueDate ? totalDue(payment, { dates: [payment.dueDate], today }) : payment.amount;
