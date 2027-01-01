import { FiguresSkeleton } from '~/components/figures';
import { Skeleton } from '~/components/ui';

/* The debts page's shape while the budget loads */
export const DebtsSkeleton = () => (
  <section aria-busy="true" aria-label="Debts" className="flex flex-col gap-3.5 md:gap-4">
    <span role="status" className="sr-only">
      Loading your budget
    </span>
    <FiguresSkeleton phoneHeight="min-h-[288px]" />
    <article
      aria-hidden="true"
      className="flex flex-col gap-3 rounded-3xl border border-border bg-surface p-3.5 md:min-h-[420px] md:p-5">
      <div className="flex min-h-11 items-center justify-between gap-3 px-1">
        <Skeleton className="h-5 w-[110px]" />
        <Skeleton className="h-4 w-[90px]" />
      </div>
      {[0, 1, 2].map(row => (
        <div key={row} className="flex min-h-[61px] items-center gap-3 px-1 md:min-h-[68px]">
          <Skeleton className="size-10 rounded-[13px]" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-[40%]" />
            <Skeleton className="h-3 w-[55%]" />
          </div>
          <Skeleton className="h-5 w-[80px]" />
        </div>
      ))}
    </article>
    <div
      aria-hidden="true"
      className="grid gap-4 max-md:hidden min-[75rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      {[0, 1].map(tile => (
        <div
          key={tile}
          className="flex min-h-[500px] flex-col gap-3 rounded-3xl border border-border bg-surface p-6 min-[75rem]:min-h-[570px] min-[90rem]:min-h-[500px]">
          <Skeleton className="h-5 w-[130px]" />
          <Skeleton className="h-3 w-[170px]" />
        </div>
      ))}
    </div>
  </section>
);
