import { cn } from '~/lib/cn';
import { signedMoney } from '../../forecastModel';
import { Forecast } from '../../hooks';

/* How a year at the monthly spend adds up */
export const SpendSums = ({ forecast }: { forecast: Forecast }) => {
  const { income, spend, projection } = forecast;
  const rows = [
    { title: 'Monthly income', amount: income },
    { title: 'Monthly spend', amount: -spend },
    { title: 'Quarterly and yearly', amount: projection.yearly, note: 'a year' },
    { title: 'Saved in 12 months', amount: projection.savedInAYear, isMain: true }
  ];

  return (
    <div
      role="group"
      aria-label="The year ahead"
      className="mt-auto border-t border-border px-1 pt-4">
      <dl className="flex flex-col gap-3">
        {rows.map(({ title, amount, note, isMain }) => (
          <div key={title} className="flex items-baseline justify-between gap-3">
            <dt className={cn('text-sm', isMain ? 'font-bold' : 'font-medium text-muted')}>
              {title}
            </dt>
            <dd className="flex flex-wrap items-baseline justify-end gap-x-2 text-right">
              <span
                className={cn(
                  'num font-extrabold',
                  isMain ? 'text-xl' : 'text-[15px]',
                  amount < 0 && 'text-expense',
                  amount > 0 && 'text-income'
                )}>
                {amount ? signedMoney(amount) : '£0.00'}
              </span>
              {note ? <span className="text-xs font-semibold text-muted">{note}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};
