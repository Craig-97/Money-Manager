import { FiguresSkeleton } from '~/components/figures';
import { Skeleton } from '~/components/ui';

const tile = 'flex flex-col gap-3 rounded-3xl border border-border bg-surface';

/* The forecast's shape while it loads */
export const ForecastSkeleton = () => (
  <section aria-busy="true" aria-label="Forecast" className="flex flex-col gap-3.5 md:gap-4">
    <span role="status" className="sr-only">
      Loading your forecast
    </span>
    <FiguresSkeleton phoneHeight="min-h-[264px]" />
    <div
      aria-hidden="true"
      className="grid gap-3.5 md:gap-4 min-[75rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      {[0, 1].map(index => (
        <div
          key={index}
          className={`${tile} min-h-[497px] p-5 md:min-h-[465px] md:p-6 min-[75rem]:min-h-[604px] min-[90rem]:min-h-[556px] min-[112rem]:min-h-[490px]`}>
          <Skeleton className="h-5 w-[130px]" />
          <Skeleton className="h-3 w-[170px]" />
        </div>
      ))}
    </div>
    <article aria-hidden="true" className={`${tile} min-h-[636px] p-5`}>
      <div className="flex min-h-11 items-center gap-4 px-1">
        <Skeleton className="h-5 w-[140px]" />
        <Skeleton shape="pill" className="h-11 w-[230px]" />
      </div>
      {[0, 1, 2, 3, 4, 5].map(index => (
        <div key={index} className="flex min-h-[68px] items-center justify-between gap-4 px-4">
          <Skeleton className="h-4 w-[110px]" />
          <Skeleton className="h-4 w-[90px]" />
          <Skeleton className="h-4 w-[90px]" />
        </div>
      ))}
    </article>
  </section>
);
