import { chartGap, chartHeight, Gridlines, keyClasses } from '~/components/charts';
import { Tooltip } from '~/components/ui';
import { chartScale } from '~/lib/charts';
import { cn } from '~/lib/cn';
import { formatDayMonth } from '~/lib/dates';
import { formatMoney } from '~/lib/format';
import { SpendingCycle } from '~/lib/spending';
import { Spending } from '../../../hooks';
import { rangeText } from '../../../spendingModel';

interface CyclesChartProps {
  spending: Spending;
  compact: boolean;
}

const noteOn = (cycle: SpendingCycle) => {
  if (cycle.recordedFrom) return `Payments since ${formatDayMonth(cycle.recordedFrom)}`;
  return cycle.current ? 'So far' : null;
};

/* The last few cycles, each split into one-off and recurring. Picking one shows it on the page. */
export const CyclesChart = ({ spending, compact }: CyclesChartProps) => {
  const { recent, cycle: shown, today, pick } = spending;
  const usual = spending.usual?.amount ?? null;
  const { max, lines } = chartScale([...recent.map(({ total }) => total), usual ?? 0]);
  const percent = (amount: number) => `${(amount / max) * 100}%`;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs font-semibold text-muted">
        <span className={keyClasses}>
          <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-accent" />
          One-off
        </span>
        <span className={keyClasses}>
          <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-border-strong" />
          Recurring
        </span>
        {usual === null ? null : (
          <span className={keyClasses}>
            <span aria-hidden="true" className="w-4 border-t-2 border-dashed border-muted" />
            <span>
              Usual <span className="num text-text">{formatMoney(usual, { whole: true })}</span>
            </span>
          </span>
        )}
      </div>
      <div className={cn('relative flex-1', chartGap(compact), chartHeight(compact))}>
        <Gridlines lines={lines} max={max} compact={compact} />
        {usual === null ? null : (
          <span
            aria-hidden="true"
            style={{ bottom: percent(usual) }}
            className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-muted"
          />
        )}
        <div role="group" aria-label="Pay cycles" className="absolute inset-0 flex">
          {recent.map(({ cycle, total, oneOff, recurring }) => {
            const isShown = cycle === shown;
            const note = noteOn(cycle);
            return (
              <Tooltip
                key={cycle.start.getTime()}
                side="top"
                tone="card"
                label={
                  <>
                    <span className="font-bold">{rangeText(cycle, today)}</span>
                    <span className="num font-bold">{formatMoney(total)}</span>
                    <span className="num">{formatMoney(oneOff)} one-off</span>
                    <span className="num">{formatMoney(recurring)} recurring</span>
                    {note ? <span>{note}</span> : null}
                  </>
                }>
                <button
                  type="button"
                  aria-pressed={isShown}
                  aria-label={[
                    rangeText(cycle, today),
                    formatMoney(total),
                    `${formatMoney(oneOff)} one-off`,
                    `${formatMoney(recurring)} recurring`,
                    ...(note ? [note] : [])
                  ].join(', ')}
                  onClick={() => pick(cycle)}
                  className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-end rounded-t-xl hover:bg-hover/60">
                  {isShown ? (
                    <span className="mb-1.5 rounded-md bg-surface px-1 num text-xs font-bold">
                      {formatMoney(total, { whole: true })}
                    </span>
                  ) : null}
                  <span
                    style={{ height: percent(oneOff) }}
                    className={cn(
                      'w-6 rounded-t bg-accent transition-opacity',
                      !isShown && 'opacity-50 group-hover:opacity-80'
                    )}
                  />
                  <span
                    style={{ height: percent(recurring) }}
                    className={cn(
                      'w-6 border-t-2 border-surface bg-border-strong transition-opacity',
                      !isShown && 'opacity-70'
                    )}
                  />
                </button>
              </Tooltip>
            );
          })}
        </div>
      </div>
      <div aria-hidden="true" className={cn('mt-2 flex h-4', chartGap(compact))}>
        {recent.map(({ cycle }) => (
          <span
            key={cycle.start.getTime()}
            className={cn(
              'flex-1 text-center num text-[11px] font-semibold whitespace-nowrap',
              cycle === shown ? 'text-text' : 'text-faint'
            )}>
            {formatDayMonth(cycle.start)}
          </span>
        ))}
      </div>
    </div>
  );
};
