import { cn } from '~/lib/cn';
import { DueInfo } from '~/lib/payments';
import { MovedTag } from '../MovedTag';
import { greenTagClasses, redTagClasses } from '../tagClasses';

// The line under the date or tag. Moved from sits at its end, and wraps under it in a narrow column
const lineClasses = 'flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-medium text-muted';

/*
 * When it's due: a tag for today, overdue or paid, otherwise the date and how far off it is. A
 * date moved off a weekend or bank holiday says so on the line underneath.
 */
export const DueCell = ({ due }: { due: DueInfo }) => {
  const moved = due.moved ? <MovedTag moved={due.moved} /> : null;
  if (due.state === 'today') {
    const today = <span className={redTagClasses}>Today</span>;
    return moved ? (
      <div className="flex flex-col items-start gap-1">
        {today}
        {moved}
      </div>
    ) : (
      today
    );
  }
  if (due.state === 'overdue' || due.state === 'paid') {
    return (
      <div className="flex flex-col items-start gap-1">
        <span className={due.state === 'paid' ? greenTagClasses : redTagClasses}>
          {due.state === 'paid' ? 'Paid' : 'Overdue'}
        </span>
        <span className={lineClasses}>
          {due.label}
          {moved}
        </span>
      </div>
    );
  }
  return (
    <div>
      <p className="text-sm font-semibold">{due.label}</p>
      <div className={cn(lineClasses, 'mt-0.5')}>
        {due.detail}
        {moved}
      </div>
    </div>
  );
};
