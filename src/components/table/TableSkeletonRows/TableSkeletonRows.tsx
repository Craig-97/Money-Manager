import { Skeleton } from '../../ui';

/* A table's or phone list's rows while the page loads: an icon, two lines, then an amount */
export const TableSkeletonRows = () =>
  [0, 1, 2, 3].map(index => (
    <div key={index} className="flex min-h-[66px] items-center gap-3 px-2">
      <Skeleton className="size-10 rounded-[13px]" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-[55%]" />
        <Skeleton className="h-3 w-[35%]" />
      </div>
      <Skeleton className="h-4 w-16" />
    </div>
  ));
