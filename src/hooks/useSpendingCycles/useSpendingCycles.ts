import { useEffect, useRef } from 'react';
import { useQuery } from '@apollo/client/react';
import { SpendingDocument } from '~/graphql/generated';
import { toIsoDate } from '~/lib/dates';
import { toCycles } from '~/lib/spending';
import { useBudget } from '../useBudget';
import { usePayCycle } from '../usePayCycle';

/*
 * Every pay cycle with what was paid in it, oldest first: null while they load or if that failed.
 * They're read again each time a page using them opens, and while it's open whenever something in the budget
 * changes, as adding, paying or undoing a payment does, or the day does, as it may be payday.
 */
export const useSpendingCycles = () => {
  const { budget, error: budgetError, retry: retryBudget } = useBudget();
  const { today, cycle } = usePayCycle(budget?.payday);
  const { data, previousData, error, refetch } = useQuery(SpendingDocument, {
    fetchPolicy: 'cache-and-network'
  });
  // What was showing stays if reading it again fails
  const payCycles = (data ?? previousData)?.budget?.payCycles;

  const day = toIsoDate(today);
  const readFor = useRef({ budget, day });
  useEffect(() => {
    const last = readFor.current;
    if (last.budget && budget && (last.budget !== budget || last.day !== day)) void refetch();
    readFor.current = { budget, day };
  }, [budget, day, refetch]);

  return {
    today,
    cycles:
      budget && payCycles?.length
        ? toCycles(payCycles, { accounts: budget.accounts, payday: cycle.end })
        : null,
    loading: !payCycles && !error && !budgetError,
    error: budgetError ?? error,
    retry: () => {
      if (budgetError) retryBudget();
      void refetch();
    }
  };
};
