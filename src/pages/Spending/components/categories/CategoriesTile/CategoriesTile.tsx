import { useState } from 'react';
import { CategoryBar, CategoryList } from '~/components/payments';
import { tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatMoney } from '~/lib/format';
import { Spending } from '../../../hooks';
import { nothingSpentText } from '../../nothingSpentText';
import { CategoryChange } from '../CategoryChange';
import { CategoryTrend } from '../CategoryTrend';

interface CategoriesTileProps {
  spending: Spending;
  compact?: boolean;
}

/* Where it went: the share of each category, then each with its last few cycles */
export const CategoriesTile = ({ spending, compact = false }: CategoriesTileProps) => {
  const { cycle, before, byCategory, recent, category, showCategory } = spending;
  // A page for each cycle, so a new one starts from its largest
  const [paged, setPaged] = useState({ cycle: cycle.start.getTime(), page: 0 });
  const page = paged.cycle === cycle.start.getTime() ? paged.page : 0;
  const shown = recent.findIndex(item => item.cycle === cycle);

  return (
    <section aria-labelledby="spending-by-category" className={cn(tileClasses(compact), 'gap-3')}>
      <div className="px-1">
        <h2 id="spending-by-category" className={tileTitle(compact)}>
          By category
        </h2>
        {before ? (
          <p className="mt-0.5 text-xs font-semibold text-muted">
            {cycle.current
              ? 'Compared with last cycle at this point'
              : 'Compared with the cycle before'}
          </p>
        ) : null}
      </div>
      {byCategory.length ? (
        <div className="px-1">
          <CategoryBar aria-label="Spent by category" slices={byCategory} />
        </div>
      ) : (
        <p className="px-1 pb-2 text-[13px] font-medium text-muted">{nothingSpentText(cycle)}</p>
      )}
      <CategoryList
        items={byCategory}
        page={page}
        onPage={next => setPaged({ cycle: cycle.start.getTime(), page: next })}
        picked={category}
        onPick={showCategory}>
        {item => (
          <>
            <CategoryTrend amounts={item.recent} shown={shown} />
            <span className="flex min-w-[84px] flex-col items-end">
              <span className="num font-bold">{formatMoney(item.amount)}</span>{' '}
              <span className="text-xs font-semibold text-muted">
                <CategoryChange change={item.change} isNew={item.isNew} />
              </span>
            </span>
          </>
        )}
      </CategoryList>
    </section>
  );
};
