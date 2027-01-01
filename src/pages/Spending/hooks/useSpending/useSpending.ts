import { useState } from 'react';
import { PaymentCategory } from '~/graphql/generated';
import { TABLE_SIZES, useTablePaging } from '~/hooks/useTablePaging';
import { toIsoDate } from '~/lib/dates';
import { ALL_CATEGORIES, categoriesUsed } from '~/lib/payments';
import { spentIn, SpendingCycle, sum } from '~/lib/spending';
import { cycleSpending, listPayments, PaymentScope } from '../../spendingModel';
import { useChangeCategory } from '../useChangeCategory';

// The payments' heading, and on a phone the search above them: picking a category scrolls there
export const PAYMENTS_HEADING_ID = 'spending-payments-title';
export const PAYMENT_FILTERS_ID = 'spending-filters';

// How many payments a phone lists before "Show more payments", and how many more each time
const PHONE_ROWS = 20;

/* Everything the page shows and does, for the cycle picked */
export const useSpending = (cycles: SpendingCycle[], today: Date) => {
  // The cycle's first day, so it stays picked when the cycles are read again. Null is the latest.
  const [picked, setPicked] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(ALL_CATEGORIES);
  const [scope, setScope] = useState<PaymentScope>('cycle');
  const [phoneRows, setPhoneRows] = useState(PHONE_ROWS);

  const found = cycles.findIndex(cycle => toIsoDate(cycle.start) === picked);
  const index = found < 0 ? cycles.length - 1 : found;
  const listed = listPayments(cycles, { index, scope, query, category });
  const table = useTablePaging(listed, { sizes: TABLE_SIZES, headingId: PAYMENTS_HEADING_ID });

  const changeCategory = useChangeCategory(cycles);

  const firstPage = () => {
    table.reset();
    setPhoneRows(PHONE_ROWS);
  };
  // A different list starts again from its top
  const narrow =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      firstPage();
    };

  // The whole page follows, with the payments no longer narrowed to what was picked before
  const pick = (cycle: SpendingCycle) => {
    setPicked(cycle.current ? null : toIsoDate(cycle.start));
    setCategory(ALL_CATEGORIES);
    setQuery('');
    setScope('cycle');
    firstPage();
  };

  return {
    ...cycleSpending(cycles, { index, today }),
    today,
    // Change category, for any payment listed
    changeCategory,
    // Nothing paid in any cycle yet
    isEmpty: cycles.every(cycle => !cycle.payments.length),
    isLastCycle: index === cycles.length - 2,
    hasPrevious: index > 0,
    hasNext: index < cycles.length - 1,
    step: (by: 1 | -1) => pick(cycles[index + by]),
    pick,
    query,
    setQuery: narrow(setQuery),
    category,
    setCategory: narrow(setCategory),
    // With the one picked, even once its last payment has been moved to another
    categories: categoriesUsed([
      ...cycles.flatMap(cycle => cycle.payments),
      ...(category === ALL_CATEGORIES ? [] : [{ category: category as PaymentCategory }])
    ]),
    // From By category: lists that category's payments and goes to them, or lists them all again
    showCategory: (next: string) => {
      const off = next === category;
      narrow(setCategory)(off ? ALL_CATEGORIES : next);
      if (off) return;
      // A search typed before could hide all of them
      setQuery('');
      const target =
        document.getElementById(PAYMENT_FILTERS_ID) ?? document.getElementById(PAYMENTS_HEADING_ID);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    scope,
    setScope: narrow(setScope),
    listed,
    listedTotal: sum(spentIn(listed)),
    // The desktop table's page of payments
    table,
    // The phone list's payments so far
    phoneList: listed.slice(0, phoneRows),
    hasMore: listed.length > phoneRows,
    showMore: () => setPhoneRows(phoneRows + PHONE_ROWS)
  };
};

export type Spending = ReturnType<typeof useSpending>;
