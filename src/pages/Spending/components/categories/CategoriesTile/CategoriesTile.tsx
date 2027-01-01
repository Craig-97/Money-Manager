import { useState } from 'react';
import { CategoryBar } from '~/components/payments';
import { Pager } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatMoney } from '~/lib/format';
import { pageOf } from '~/lib/paging';
import { Spending } from '../../../hooks';
import { nothingSpentText } from '../../nothingSpentText';
import { tileClasses, tileTitle } from '../../tileClasses';
import { CategoryChange } from '../CategoryChange';
import { CategoryIcon } from '../CategoryIcon';
import { CategoryTrend } from '../CategoryTrend';

const PAGE_SIZE = 6;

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
  const list = pageOf(byCategory, { size: PAGE_SIZE, page });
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
      <ul
        // Every page keeps a full page's height, so paging doesn't resize the tile
        style={list.paged ? { minHeight: `${PAGE_SIZE * 48}px` } : undefined}
        className="flex flex-1 flex-col">
        {list.items.map(item => {
          const isPicked = item.category === category;
          return (
            <li key={item.category}>
              <button
                type="button"
                aria-pressed={isPicked}
                onClick={() => showCategory(item.category)}
                className={cn(
                  'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl px-1.5 text-left text-sm transition-colors',
                  isPicked ? 'bg-accent-soft' : 'hover:bg-hover'
                )}>
                <CategoryIcon category={item.category} colour={item.colour} />
                <span className="min-w-0 flex-1 font-bold">{item.label}</span>
                <CategoryTrend amounts={item.recent} shown={shown} />
                <span className="flex min-w-[84px] flex-col items-end">
                  <span className="num font-bold">{formatMoney(item.amount)}</span>{' '}
                  <span className="text-xs font-semibold text-muted">
                    <CategoryChange change={item.change} isNew={item.isNew} />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {list.paged ? (
        <Pager
          paging={list}
          onPage={next => setPaged({ cycle: cycle.start.getTime(), page: next })}
          of="categories"
          variant="legend"
        />
      ) : null}
    </section>
  );
};
