import { cn } from '~/lib/cn';
import { Skeleton } from '../../ui';

interface FiguresSkeletonProps {
  // The purple card's height on a phone, where it holds more
  phoneHeight: string;
}

/* The key figures' shape while a page loads: four cards, or the purple one alone on a phone */
export const FiguresSkeleton = ({ phoneHeight }: FiguresSkeletonProps) => (
  <section
    aria-hidden="true"
    className="grid gap-4 min-[35rem]:grid-cols-2 min-[68.8125rem]:grid-cols-4">
    <div
      className={cn(
        'flex flex-col gap-3 rounded-3xl bg-hero-bg p-5 md:min-h-[150px] min-[68.8125rem]:min-h-40',
        phoneHeight
      )}>
      <Skeleton tone="hero" className="my-2 h-4 w-[90px]" />
      <Skeleton tone="hero" className="h-8 w-[150px]" />
      <Skeleton tone="hero" className="mt-auto h-3.5 w-[190px]" />
    </div>
    {[0, 1, 2].map(index => (
      <div
        key={index}
        className="flex min-h-[150px] min-w-0 flex-col gap-3 rounded-3xl border border-border bg-surface p-5 max-md:hidden min-[68.8125rem]:min-h-40">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-8 rounded-[10px]" />
          <Skeleton className="h-4 w-[90px]" />
        </div>
        <Skeleton className="h-8 w-[140px]" />
        <Skeleton className="mt-auto h-3.5 w-[150px]" />
      </div>
    ))}
  </section>
);
