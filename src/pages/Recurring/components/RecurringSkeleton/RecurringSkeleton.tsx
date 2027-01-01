import { FiguresSkeleton } from '~/components/figures';
import { TableSkeletonRows } from '~/components/table';
import { Skeleton } from '~/components/ui';

const card = 'flex min-w-0 flex-col rounded-3xl border border-border bg-surface p-3.5 md:p-5';

/* The recurring page's shape while the budget loads */
export const RecurringSkeleton = () => (
  <section aria-busy="true" aria-label="Recurring" className="flex flex-col gap-3.5 md:gap-4">
    <span role="status" className="sr-only">
      Loading your budget
    </span>

    <FiguresSkeleton phoneHeight="min-h-[262px]" />

    <div
      aria-hidden="true"
      className="grid gap-3.5 md:gap-4 min-[90rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className={`${card} gap-4`}>
        <Skeleton className="h-6 w-[110px]" />
        <div className="grid gap-x-10 gap-y-4 md:grid-cols-2">
          {[0, 1].map(list => (
            <div key={list} className="flex flex-col">
              <Skeleton className="mb-3 h-4 w-[90px]" />
              {[0, 1, 2, 3, 4].map(row => (
                <div
                  key={row}
                  className={`flex min-h-14 items-center gap-3 ${row > 2 ? 'max-md:hidden' : ''}`}>
                  <Skeleton className="size-9 rounded-xl" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-4 w-[55%]" />
                    <Skeleton className="h-3 w-[70%]" />
                  </div>
                  <Skeleton className="h-4 w-14" />
                </div>
              ))}
              <Skeleton className="my-3.5 h-4 w-[140px]" />
            </div>
          ))}
        </div>
      </div>
      <div className={`${card} gap-3`}>
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-6 w-[110px]" />
          <Skeleton shape="pill" className="h-12 w-[140px]" />
        </div>
        <Skeleton shape="pill" className="h-3.5 w-full" />
        <TableSkeletonRows />
      </div>
    </div>

    <article aria-hidden="true" className={`${card} gap-3.5`}>
      <div className="flex items-center justify-between gap-3 px-1">
        <Skeleton className="h-6 w-[110px]" />
        <Skeleton shape="pill" className="hidden h-11 w-[140px] md:block" />
      </div>
      <Skeleton shape="pill" className="h-12 w-full" />
      <TableSkeletonRows />
    </article>
  </section>
);
