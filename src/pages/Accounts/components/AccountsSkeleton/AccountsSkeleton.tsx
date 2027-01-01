import { FiguresSkeleton } from '~/components/figures';
import { Skeleton } from '~/components/ui';

/* The accounts page's shape while the budget loads */
export const AccountsSkeleton = () => (
  <section aria-busy="true" aria-label="Accounts" className="flex flex-col gap-3.5 md:gap-4">
    <span role="status" className="sr-only">
      Loading your budget
    </span>
    <FiguresSkeleton phoneHeight="min-h-[270px]" />
    {[0, 1].map(list => (
      <article
        key={list}
        aria-hidden="true"
        className="flex flex-col gap-1 rounded-3xl border border-border bg-surface px-4 py-1.5 md:px-7 md:py-5">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <Skeleton className="h-5 w-[90px]" />
          <Skeleton className="h-4 w-[80px]" />
        </div>
        {[0, 1].map(row => (
          <div key={row} className="flex min-h-[72px] items-center gap-3.5">
            <Skeleton className="size-[38px] rounded-xl" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-[40%]" />
              <Skeleton className="h-3 w-[55%]" />
            </div>
            <Skeleton className="h-5 w-[80px]" />
          </div>
        ))}
      </article>
    ))}
  </section>
);
