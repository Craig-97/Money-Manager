import { CalendarDays } from 'lucide-react';
import { FigureTile } from '~/components/figures';
import { formatMoney, plural, roundPence } from '~/lib/format';
import { Spending } from '../../../hooks';
import { Change } from '../Change';

/* What a cycle usually comes to, and how this one is doing against it */
export const UsualCycle = ({ spending }: { spending: Spending }) => {
  const { usual, cycle, daysLeft } = spending;
  if (!usual) {
    return (
      <FigureTile Icon={CalendarDays} title="Usual cycle" figure="—">
        Shows after your first full cycle
      </FigureTile>
    );
  }

  const { amount, spent } = usual;
  const percent = amount && spent !== null ? Math.round((spent / amount) * 100) : null;
  return (
    <FigureTile Icon={CalendarDays} title="Usual cycle" figure={formatMoney(amount)}>
      {spent === null ? null : (
        <div className="flex flex-col gap-2">
          {percent === null ? null : (
            <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-track">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${Math.min(100, percent)}%` }}
              />
            </div>
          )}
          <p className="flex flex-wrap justify-between gap-x-2 text-xs font-semibold">
            {cycle.current ? (
              <>
                <span>{percent === null ? null : `${percent}% of it spent`}</span>
                <span>{plural(daysLeft, 'day')} left</span>
              </>
            ) : (
              <span>
                <Change
                  change={roundPence(spent - amount)}
                  against="usual"
                  className="num font-bold text-text"
                />
              </span>
            )}
          </p>
        </div>
      )}
    </FigureTile>
  );
};
