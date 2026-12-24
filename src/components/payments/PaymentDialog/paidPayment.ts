import { addDays, formatShortDate, parseIsoDate } from '~/lib/dates';
import { formatBalance, roundPence } from '~/lib/format';
import { accountChoices, FormAccount } from './paymentAccounts';
import { iso, PaymentFormValues } from './paymentFormValues';

interface Options {
  accounts: readonly FormAccount[];
  today: Date;
  // The amount typed, or null until it's a real one
  amount: number | null;
}

/*
 * A new one-off that's been paid already: the days to pick from, and what logging it does to its
 * account's balance. Paid before the day that balance was last typed in, the balance should have it
 * already, so it's left alone unless they say otherwise.
 */
export const paidPayment = (values: PaymentFormValues, { accounts, today, amount }: Options) => {
  const income = values.type === 'INCOME';
  const { from, several } = accountChoices(values, accounts);
  const balance = from?.balance ?? 0;
  const updatedOn = from?.balanceUpdatedAt;
  const includesIt = !!updatedOn && values.paidOn < iso(updatedOn);
  const changesBalance = values.changeBalance ?? !includesIt;
  const after = amount ? roundPence(balance + (income ? amount : -amount)) : null;
  const name = several && from ? from.name : 'Bank balance';

  return {
    income,
    today: iso(today),
    yesterday: iso(addDays(today, -1)),
    changesBalance,
    // "Bank balance £10,000.00 → £9,957.50", or why it stays as it is
    balance: changesBalance
      ? {
          text: name,
          now: formatBalance(balance),
          after: after === null ? null : formatBalance(after)
        }
      : {
          text:
            includesIt && updatedOn
              ? `You updated it on ${formatShortDate(updatedOn, today)}, so it should already include this`
              : `Stays at ${formatBalance(balance)}, as it already includes this`,
          now: null,
          after: null
        }
  };
};

/* Whether the day it was paid is a real one that has come */
export const isPaidOnOk = (paidOn: string, today: Date) => {
  const date = parseIsoDate(paidOn);
  return !!date && date <= today;
};
