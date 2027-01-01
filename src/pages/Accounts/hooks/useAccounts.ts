import { useAccountActions } from '~/hooks/useAccountActions';
import { Budget } from '~/hooks/useBudget';
import { usePayCycle } from '~/hooks/usePayCycle';
import {
  Account,
  accountTotals,
  beforePaydayByAccount,
  hasSeveralSpending,
  isSpending,
  paidIntoAccountOf,
  savingsOf,
  spendingOf,
  toAccounts
} from '~/lib/accounts';
import { debtTotals, isDebt } from '~/lib/debts';
import { roundPence } from '~/lib/format';
import { toPayments } from '~/lib/payments';

/* Everything the Accounts page shows and does, worked out from the budget */
export const useAccounts = (budget: Budget) => {
  const { today, holidays, cycle } = usePayCycle(budget.payday);
  const { setCounts } = useAccountActions(budget);

  const accounts = toAccounts(budget.accounts, today);
  const payments = toPayments(budget, { today, holidays });
  const debts = payments.filter(isDebt).filter(debt => debt.debt.balance > 0);
  const totals = accountTotals(accounts, { owed: debtTotals(debts).left });
  const several = hasSeveralSpending(accounts);

  const byAccount = beforePaydayByAccount(accounts, { payments, cycle, today });
  const spendingRows = byAccount.filter(row => isSpending(row.account));
  const savingsRows = byAccount.filter(row => !isSpending(row.account));
  // The figures add up the spending accounts that count in free to spend, as the board does
  const countedRows = spendingRows.filter(row => row.account.counts);
  const now = roundPence(countedRows.reduce((sum, row) => sum + row.account.balance, 0));
  const left = roundPence(countedRows.reduce((sum, row) => sum + row.left, 0));
  // Money moving between these accounts neither comes in nor goes out of them
  const comesIn = roundPence(
    countedRows
      .flatMap(row => row.movements)
      .filter(item => item.amount > 0 && !countedRows.some(row => row.account === item.other))
      .reduce((sum, item) => sum + item.amount, 0)
  );
  const paidInto = paidIntoAccountOf(accounts);

  return {
    today,
    cycle,
    accounts,
    spending: spendingOf(accounts),
    savings: savingsOf(accounts),
    several,
    paidInto,
    debts,
    totals,
    beforePayday: {
      spending: spendingRows,
      // The accounts the figures are across
      counted: countedRows.map(row => row.account),
      savings: savingsRows,
      now,
      left,
      comesIn,
      goesOut: roundPence(now + comesIn - left),
      monthlyIncome: budget.monthlyIncome
    },
    // For its row in Balances: the first day before payday that it goes below £0. One that's already
    // there says so in red.
    belowFromOf: (account: Account) =>
      account.balance < 0
        ? null
        : (spendingRows.find(row => row.account.id === account.id)?.belowFrom ?? null),
    // Switching an account in or out of free to spend, straight from its row
    setCounts
  };
};

export type Accounts = ReturnType<typeof useAccounts>;
