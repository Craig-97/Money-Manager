import { formatShortDate, isSameDay } from '../dates';
import { amountsDue } from '../debts/payments';
import { roundPence } from '../format';
import { PayCycle } from '../payday';
import { datesDue, Payment, signed } from '../payments';
import { Account, accountOf } from './accounts';

/*
 * What each account has left by payday once its own payments go out: the Accounts page's Before
 * payday view. A payment that moves money between accounts goes out of one and into the other, so
 * the total across them doesn't change.
 */

interface Movement {
  // The payment and date, so each date of a weekly payment has its own row
  key: string;
  payment: Payment;
  date: Date;
  // Negative for money out of this account
  amount: number;
  // For money moving between accounts, the account at the other end
  other: Account | null;
}

export interface AccountBeforePayday {
  account: Account;
  // Still to come before payday, oldest first
  movements: Movement[];
  goesOut: number;
  comesIn: number;
  left: number;
  // The lowest the balance gets from today to payday, and when; null with nothing to come. It's
  // today's balance when what comes in keeps it above that.
  lowest: { amount: number; date: Date } | null;
  // The first day a payment leaves it below £0; null when none does
  belowFrom: Date | null;
  // Money moving on payday itself, which counts in the next cycle
  onPayday: Movement[];
}

/* "Goes below £0 on Sun 10 Jan", keeping the date together when it wraps */
export const belowZeroOn = (from: Date, today: Date) =>
  `Goes below £0 on ${formatShortDate(from, today).replaceAll(' ', '\u00a0')}`;

const movement = (
  payment: Payment,
  { date, amount, other }: { date: Date; amount: number; other: Account | null }
): Movement => ({ key: `${payment.id}:${date.getTime()}`, payment, date, amount, other });

export const beforePaydayByAccount = (
  accounts: readonly Account[],
  { payments, cycle, today }: { payments: readonly Payment[]; cycle: PayCycle; today: Date }
): AccountBeforePayday[] => {
  const moves = new Map(accounts.map(account => [account.id, [] as Movement[]]));
  const onPayday = new Map(accounts.map(account => [account.id, [] as Movement[]]));

  for (const payment of payments) {
    const from = accountOf(payment, accounts);
    const into =
      payment.kind === 'recurring' && payment.paysInto
        ? (accounts.find(account => account.id === payment.paysInto) ?? null)
        : null;
    const dates = datesDue(payment, cycle);
    // A debt's last payment takes what's left rather than its full amount
    const amounts = amountsDue(payment, { dates, today });
    dates.forEach((date, index) => {
      const amount = amounts[index];
      if (from)
        moves.get(from.id)!.push(
          movement(payment, {
            date,
            amount: signed(amount, payment.type),
            other: into
          })
        );
      if (into) moves.get(into.id)!.push(movement(payment, { date, amount, other: from }));
    });
    // A transfer on payday itself, like a top-up when pay lands
    if (into && from && payment.dueDate && isSameDay(payment.dueDate, cycle.end)) {
      const date = payment.dueDate;
      onPayday
        .get(from.id)!
        .push(movement(payment, { date, amount: -payment.amount, other: into }));
      onPayday.get(into.id)!.push(movement(payment, { date, amount: payment.amount, other: from }));
    }
  }

  return accounts.map(account => {
    const movements = moves
      .get(account.id)!
      .toSorted((a, b) => a.date.getTime() - b.date.getTime());
    let running = account.balance;
    let lowest = { amount: account.balance, date: today };
    let belowFrom: Date | null = null;
    for (const item of movements) {
      running = roundPence(running + item.amount);
      // One still to pay from before today comes off today at the earliest
      const date = item.date < today ? today : item.date;
      if (running < lowest.amount) lowest = { amount: running, date };
      if (running < 0) belowFrom ??= date;
    }
    const sum = (sign: 1 | -1) =>
      roundPence(
        movements
          .filter(item => item.amount * sign > 0)
          .reduce((total, item) => total + item.amount * sign, 0)
      );
    return {
      account,
      movements,
      goesOut: sum(-1),
      comesIn: sum(1),
      left: running,
      lowest: movements.length ? lowest : null,
      belowFrom,
      onPayday: onPayday.get(account.id)!
    };
  });
};
