import { useState } from 'react';
import { Budget } from '~/hooks/useBudget';
import { useDebtActions } from '~/hooks/useDebtActions';
import { usePayCycle } from '~/hooks/usePayCycle';
import { TABLE_SIZES, useTablePaging } from '~/hooks/useTablePaging';
import {
  debtTotals,
  isDebt,
  monthlyInterest,
  paidOffThisCycle,
  simulatePayoff,
  totalDue
} from '~/lib/debts';
import { roundPence } from '~/lib/format';
import { datesDue, toPayments } from '~/lib/payments';
import { DebtSort, sortDebts } from '../../debtsModel';

// The desktop table's title, which turning its page brings back into view
export const DEBTS_TITLE_ID = 'debts-title';

/* The budget's debts, what they add up to, and when they'd be paid off as things are */
export const useDebts = (budget: Budget) => {
  const { today, holidays, cycle } = usePayCycle(budget.payday);
  const actions = useDebtActions(budget.id);
  const [sort, setSort] = useState<DebtSort>('rate');

  const debts = toPayments(budget, { today, holidays }).filter(isDebt);
  // As things are: each debt keeps its own payment, with nothing extra
  const base = simulatePayoff(debts);
  // One that's paid off keeps its dates, but has nothing left to take
  const owing = debts.filter(debt => debt.debt.balance > 0);
  const dueBeforePayday = owing
    .filter(debt => datesDue(debt, cycle).length > 0)
    .toSorted((a, b) => a.dueDate!.getTime() - b.dueDate!.getTime());
  const sorted = sortDebts(debts, { sort, clearedIn: base.clearedIn });
  const table = useTablePaging(sorted, { sizes: TABLE_SIZES, headingId: DEBTS_TITLE_ID });

  return {
    today,
    debts,
    sorted,
    // The desktop table's page of debts
    table,
    sort,
    // A new order starts the table again from the first page
    setSort: (next: DebtSort) => {
      setSort(next);
      table.reset();
    },
    totals: debtTotals(debts),
    base,
    interest: monthlyInterest(debts),
    paidThisCycle: paidOffThisCycle(debts),
    dueBeforePayday,
    // Every date counts: a weekly debt has several before payday
    dueTotal: roundPence(
      dueBeforePayday.reduce(
        (total, debt) => total + totalDue(debt, { dates: datesDue(debt, cycle), today }),
        0
      )
    ),
    // The rest, next due after payday, soonest first
    dueAfterPayday: owing
      .filter(debt => debt.dueDate && !dueBeforePayday.includes(debt))
      .toSorted((a, b) => a.dueDate!.getTime() - b.dueDate!.getTime()),
    actions
  };
};

export type Debts = ReturnType<typeof useDebts>;
