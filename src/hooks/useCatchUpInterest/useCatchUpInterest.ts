import { useEffect, useRef } from 'react';
import { useMutation } from '@apollo/client/react';
import { CatchUpInterestDocument } from '~/graphql/generated';
import { fromApiDate, toIsoDate } from '~/lib/dates';
import { useBudget } from '../useBudget';
import { useToday } from '../useToday';

/*
 * Savings interest is added on the day it's paid, so nobody has to. Once the budget has loaded, any
 * payment that's come since the app was last opened is added, once a day the app is open; the API won't add one
 * twice, so another tab doing the same is fine.
 */
export const useCatchUpInterest = () => {
  const { budget } = useBudget();
  const [catchUp] = useMutation(CatchUpInterestDocument);
  const asked = useRef<string | null>(null);

  const today = useToday();
  const due = !!budget?.accounts.some(account => {
    const next = fromApiDate(account.interest?.nextDate);
    return !!next && next <= today;
  });
  const budgetId = budget?.id ?? null;
  const askedKey = budgetId && `${budgetId}:${toIsoDate(today)}`;

  useEffect(() => {
    if (!budgetId || !due || asked.current === askedKey) return;
    asked.current = askedKey;
    // Nothing to tell anyone if it fails: it's tried again on the next visit
    catchUp({ variables: { budgetId } }).catch(() => undefined);
  }, [budgetId, askedKey, due, catchUp]);
};
