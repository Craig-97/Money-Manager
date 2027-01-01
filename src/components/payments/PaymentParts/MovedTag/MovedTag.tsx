import { CalendarDays } from 'lucide-react';
import { cn } from '~/lib/cn';
import { MovedDate } from '~/lib/payments';
import { Tooltip } from '../../../ui';
import { accentTagClasses } from '../tagClasses';

/*
 * "Moved from Sat 24" under a payment's date, when it was moved off a weekend or bank holiday. Short,
 * as on phones, to fit a table's column, and in one too narrow even for that its text wraps.
 * Hovering or focusing it says the date in full, why, and where to change it.
 */
export const MovedTag = ({ moved }: { moved: MovedDate }) => (
  <Tooltip
    side="top"
    tone="card"
    label={
      <>
        <span className="font-bold">{moved.reason}</span>
        <span>{moved.outcome}</span>
        <span className="text-muted">Change this in the payment or in Profile</span>
      </>
    }>
    <span
      tabIndex={0}
      className={cn(
        accentTagClasses,
        'h-auto min-h-[22px] max-w-full min-w-[6.25rem] gap-[5px] rounded-[11px] px-2 py-0.5 text-[11px] leading-[1.3] text-balance whitespace-normal'
      )}>
      <CalendarDays size={12} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
      {moved.short}
    </span>
  </Tooltip>
);
