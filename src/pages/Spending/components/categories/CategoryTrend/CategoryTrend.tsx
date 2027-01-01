import { cn } from '~/lib/cn';

interface CategoryTrendProps {
  // What the category came to in each cycle, oldest first
  amounts: number[];
  // Which of them is showing on the page
  shown: number;
}

/* A category over the recent cycles as small bars on a scale of their own */
export const CategoryTrend = ({ amounts, shown }: CategoryTrendProps) => {
  const top = Math.max(...amounts, 1);
  return (
    <span aria-hidden="true" className="flex h-6 w-[52px] shrink-0 items-end justify-end gap-[3px]">
      {amounts.map((amount, index) => (
        <span
          key={index}
          // Tall enough to see that there was something, however little
          style={{ height: `${Math.max(amount ? 12 : 0, (amount / top) * 100)}%` }}
          className={cn(
            'min-h-0.5 w-1.5 rounded-t-xs',
            index === shown ? 'bg-accent' : 'bg-border-strong'
          )}
        />
      ))}
    </span>
  );
};
