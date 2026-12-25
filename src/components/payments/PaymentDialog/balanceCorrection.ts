import { formatBalance, roundPence } from '~/lib/format';
import { Payment, signed } from '~/lib/payments';
import { accountChoices, FormAccount } from './paymentAccounts';
import { PaymentFormValues } from './paymentFormValues';

interface Options {
  payment: Payment | undefined;
  accounts: readonly FormAccount[];
  // The amount typed, or null until it's a real one
  amount: number | null;
}

/*
 * What saving an edited one-off that's been paid does to the balances, as the API corrects them: by
 * the difference, or on both accounts when it's moved to another. An account whose balance was
 * typed in since it was paid is right already. Null when nothing about the money has changed.
 */
export const balanceCorrection = (
  values: PaymentFormValues,
  { payment, accounts, amount }: Options
) => {
  if (payment?.kind !== 'oneOff' || !payment.paidAt || !amount) return null;
  const { paidAt } = payment;
  const { from: to, several } = accountChoices(values, accounts);
  const saved = {
    type: payment.type,
    account: payment.account ?? '',
    tracked: false,
    paysInto: ''
  };
  const { from } = accountChoices(saved, accounts);
  if (!from || !to) return null;
  const change = signed(amount, values.type);
  if (change === payment.signedAmount && from.id === to.id) return null;

  const taken = payment.balanceChange ?? payment.signedAmount;
  const difference = [{ account: to, by: change - taken }];
  const swap = [
    { account: from, by: -taken },
    { account: to, by: change }
  ];
  const changes = (from.id === to.id ? difference : swap).filter(
    // One logged without changing the balance still doesn't
    ({ account, by }) =>
      taken !== 0 && by !== 0 && !(account.balanceTypedInAt && account.balanceTypedInAt > paidAt)
  );

  return {
    // "Bank balance £957.50 → £950.00", for each account it changes
    changes: changes.map(({ account, by }) => ({
      id: account.id,
      name: several ? account.name : 'Bank balance',
      before: formatBalance(account.balance),
      after: formatBalance(roundPence(account.balance + by))
    })),
    // Why nothing moves, when the amount having changed says it might
    stays: changes.length
      ? null
      : `${several ? to.name : 'Bank balance'} stays at ${formatBalance(to.balance)}, as it already includes this`
  };
};
