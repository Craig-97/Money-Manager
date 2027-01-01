import { cn } from '~/lib/cn';
import { ForecastPayday, movedTitle } from '../../forecastModel';

interface BankHolidayTagProps {
  payday: ForecastPayday;
  className: string;
}

/* A payday moved by a bank holiday, or by the person */
export const BankHolidayTag = ({ payday, className }: BankHolidayTagProps) =>
  payday.movedFrom ? (
    <span
      title={movedTitle(payday)}
      className={cn(
        'inline-flex items-center rounded-full bg-accent-soft font-bold whitespace-nowrap text-accent-text',
        className
      )}>
      {payday.movedBy === 'you' ? 'Moved' : 'Bank holiday'}
    </span>
  ) : null;
