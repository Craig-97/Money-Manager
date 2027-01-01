import { useState } from 'react';
import { CategoryBar, CategoryList } from '~/components/payments';
import { SegmentedControl, tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatMoney } from '~/lib/format';
import { Recurring } from '../../hooks';
import { CATEGORY_PERIODS, CategoryPeriod, signedTotal } from '../../recurringModel';

interface CategoryTileProps {
  recurring: Recurring;
  compact?: boolean;
}

/*
 * Recurring payments by category, a year or a month of them: one bar, then each with its share of
 * money out. A month leaves quarterly and yearly payments out, giving them as a yearly figure under
 * the title. Picking a category lists its payments below.
 */
export const CategoryTile = ({ recurring, compact = false }: CategoryTileProps) => {
  const { breakdown, categoryPeriod: period } = recurring;
  const [page, setPage] = useState(0);
  if (!recurring.hasCategories) return null;

  // The categories change between a year and a month, so the list starts again
  const changePeriod = (next: CategoryPeriod) => {
    recurring.setCategoryPeriod(next);
    setPage(0);
  };

  return (
    <section aria-labelledby="categories-title" className={cn(tileClasses(compact), 'gap-3')}>
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <h2 id="categories-title" className={tileTitle(compact)}>
            By category
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-muted">
            {breakdown.averaged ? '≈ ' : null}
            <span className={cn('num font-bold', breakdown.net >= 0 ? 'text-income' : 'text-text')}>
              {signedTotal(breakdown.net)}
            </span>{' '}
            a {period}
            {breakdown.annual > 0 ? (
              <>
                {' '}
                · + <span className="num font-bold text-text">{formatMoney(breakdown.annual)}</span>
                /yr annual
              </>
            ) : null}
          </p>
        </div>
        <SegmentedControl
          aria-label="Show categories by"
          value={period}
          onValueChange={changePeriod}
          options={CATEGORY_PERIODS}
          className="shrink-0"
        />
      </div>
      {breakdown.spending.length ? (
        <div className="px-1">
          <CategoryBar
            aria-label={
              period === 'year' ? 'Yearly spend by category' : 'Monthly spend by category'
            }
            slices={breakdown.spending}
            per={`a ${period}`}
          />
        </div>
      ) : null}
      {breakdown.items.length ? null : (
        <p className="px-1 pb-2 text-[13px] font-medium text-muted">
          Only quarterly and yearly payments, which aren&apos;t counted by the month.
        </p>
      )}
      <CategoryList
        items={breakdown.items}
        page={page}
        onPage={setPage}
        picked={recurring.category}
        onPick={recurring.showCategory}>
        {({ amount, share }) => (
          <>
            <span className={cn('num font-bold', share === null && 'text-income')}>
              {signedTotal(amount)}
            </span>
            <span className="w-9 text-right num text-xs font-semibold text-muted">
              {share === null ? null : `${Math.round(share * 100)}%`}
            </span>
          </>
        )}
      </CategoryList>
    </section>
  );
};
