import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '~/components/ui';
import { cn } from '~/lib/cn';
import { Spending } from '../../hooks';
import { rangeText } from '../../spendingModel';

interface CycleStepperProps {
  spending: Spending;
  // On the phone's hero, as wide as it is
  hero?: boolean;
}

const nameOf = ({ cycle, isLastCycle }: Spending) => {
  if (cycle.current) return 'This cycle';
  return isLastCycle ? 'Last cycle' : 'Pay cycle';
};

/* Steps back and forth through the pay cycles; the whole page follows */
export const CycleStepper = ({ spending, hero = false }: CycleStepperProps) => {
  const { cycle, today, hasPrevious, hasNext, step } = spending;
  const button = cn(
    'disabled:cursor-default disabled:opacity-35',
    hero && 'bg-hero-chip text-hero-text hover:bg-hero-chip hover:text-hero-text'
  );
  const size = hero ? 'md' : 'sm';

  return (
    <div
      role="group"
      aria-label="Pay cycle"
      className={cn(
        'flex items-center',
        hero
          ? 'relative justify-between gap-2'
          : 'h-12 gap-1 rounded-full border border-border bg-surface px-1.5'
      )}>
      <IconButton
        size={size}
        aria-label="Previous cycle"
        disabled={!hasPrevious}
        onClick={() => step(-1)}
        className={button}>
        <ChevronLeft size={18} aria-hidden="true" />
      </IconButton>
      <p
        aria-live="polite"
        className={cn('text-center text-[13px] font-bold', !hero && 'min-w-[178px]')}>
        {nameOf(spending)}{' '}
        <span className={cn('num font-semibold', hero ? 'text-hero-muted' : 'text-muted')}>
          · {rangeText(cycle, today)}
        </span>
      </p>
      <IconButton
        size={size}
        aria-label="Next cycle"
        disabled={!hasNext}
        onClick={() => step(1)}
        className={button}>
        <ChevronRight size={18} aria-hidden="true" />
      </IconButton>
    </div>
  );
};
