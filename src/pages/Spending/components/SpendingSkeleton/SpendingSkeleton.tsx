import { FiguresSkeleton } from '~/components/figures';
import { TableSkeletonRows } from '~/components/table';
import { Skeleton } from '~/components/ui';
import { cn } from '~/lib/cn';

const card = 'flex min-w-0 flex-col rounded-3xl border border-border bg-surface';

/* The page's shape while the payments load */
export const SpendingSkeleton = () => (
  <div aria-busy="true" aria-label="Spending" className="flex flex-col gap-3.5 md:gap-4">
    <span role="status" className="sr-only">
      Loading your spending
    </span>

    <FiguresSkeleton phoneHeight="min-h-[216px]" />

    <section
      aria-hidden="true"
      className="grid gap-3.5 md:gap-4 min-[75rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className={cn(card, 'gap-4 p-3.5 md:p-5')}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-5 w-[100px]" />
          <Skeleton shape="pill" className="h-12 w-[210px]" />
        </div>
        <Skeleton className="min-h-[250px] w-full grow rounded-2xl md:min-h-[335px] min-[75rem]:min-h-[380px]" />
      </div>
      <div className={cn(card, 'gap-3 p-3.5 md:p-5')}>
        <Skeleton className="h-5 w-[110px]" />
        <Skeleton shape="pill" className="h-3.5 w-full" />
        <TableSkeletonRows />
      </div>
    </section>

    <section aria-hidden="true" className={cn(card, 'gap-3.5 p-3 md:p-5')}>
      <Skeleton className="h-5 w-[100px]" />
      <TableSkeletonRows />
    </section>
  </div>
);
