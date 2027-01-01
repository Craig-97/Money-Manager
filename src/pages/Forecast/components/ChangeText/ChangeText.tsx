import { cn } from '~/lib/cn';
import { signedMoney } from '../../forecastModel';

/* How much more or less than the month before, in pounds. Nothing for the first month. */
export const ChangeText = ({ change, className }: { change: number | null; className: string }) =>
  change === null ? null : (
    <span
      className={cn(
        'num font-bold whitespace-nowrap',
        change < 0 ? 'text-expense' : 'text-income',
        className
      )}>
      {signedMoney(change)}
    </span>
  );
