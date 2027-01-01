import { useEffect, useRef } from 'react';
import { useQuery } from '@apollo/client/react';
import { SpendingDocument } from '~/graphql/generated';
import { useBudget } from '~/hooks/useBudget';
import { usePayCycle } from '~/hooks/usePayCycle';
import { toCycles } from '../../spendingModel';

/*
 * Every pay cycle with what was paid in it, oldest first: null while they load or if that failed.
 * They're read again each time the page opens, and whenever something in the budget changes while
 * it's open, as adding, paying or undoing a payment does.
 */
export const useSpendingCycles = () => {
  const { budget, error: budgetError, retry: retryBudget } = useBudget();
  const { today, cycle } = usePayCycle(budget?.payday);
  const { data, previousData, error, refetch } = useQuery(SpendingDocument, {
    fetchPolicy: 'cache-and-network'
  });
  // What was showing stays if reading it again fails
  const payCycles = (data ?? previousData)?.budget?.payCycles;

  const readFor = useRef(budget);
  useEffect(() => {
    if (readFor.current && budget && readFor.current !== budget) void refetch();
    readFor.current = budget;
  }, [budget, refetch]);

  return {
    today,
    cycles:
      budget && payCycles?.length
        ? toCycles(payCycles, { accounts: budget.accounts, payday: cycle.end })
        : null,
    error: budgetError ?? error,
    retry: () => {
      if (budgetError) retryBudget();
      void refetch();
    }
  };
};
