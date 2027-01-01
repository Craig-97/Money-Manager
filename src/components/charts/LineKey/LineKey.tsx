import { cn } from '~/lib/cn';

/* Which line is which: solid for the one the chart is about, dashed for what it's compared with */
export const LineKey = ({ dashed = false }: { dashed?: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      'w-4 shrink-0',
      dashed ? 'border-t-2 border-dashed border-faint' : 'h-1 rounded-full bg-accent'
    )}
  />
);
