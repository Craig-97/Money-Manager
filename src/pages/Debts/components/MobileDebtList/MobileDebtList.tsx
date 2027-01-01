import { ListFilter } from 'lucide-react';
import { MobileList } from '~/components/table';
import { tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { DEBT_SORTS, sortLabelOf } from '../../debtsModel';
import { Debts, DEBTS_TITLE_ID } from '../../hooks';
import { MobileDebtRow } from '../MobileDebtRow';

/* Mobile: the debts as a list, each opening its own page. The sort button steps through the orders. */
export const MobileDebtList = ({ debts }: { debts: Debts }) => {
  const { sorted, sort, setSort, base, today } = debts;
  const nextSort =
    DEBT_SORTS[(DEBT_SORTS.findIndex(s => s.value === sort) + 1) % DEBT_SORTS.length];

  return (
    <section aria-labelledby={DEBTS_TITLE_ID} className={cn(tileClasses(true), 'gap-1 p-1.5')}>
      <div className="flex min-h-11 items-center justify-between gap-2 pr-1 pl-2.5">
        <h2 id={DEBTS_TITLE_ID} className={tileTitle(true)}>
          Your debts
        </h2>
        <button
          type="button"
          onClick={() => setSort(nextSort.value)}
          aria-label={`Sorted by ${sortLabelOf(sort).toLowerCase()}. Sort by ${nextSort.label.toLowerCase()}`}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-[13px] font-semibold text-muted hover:bg-hover">
          <ListFilter size={15} aria-hidden="true" />
          {sortLabelOf(sort)}
        </button>
      </div>
      <MobileList>
        {sorted.map(debt => (
          <MobileDebtRow
            key={debt.id}
            debt={debt}
            clearedIn={base.clearedIn[debt.id]}
            today={today}
          />
        ))}
      </MobileList>
    </section>
  );
};
