import { chartScale } from '~/lib/charts';
import { cn } from '~/lib/cn';
import { addDays, daysBetween, formatDayMonth, formatShortDay } from '~/lib/dates';
import { formatMoney } from '~/lib/format';
import { useDayPicker } from './useDayPicker';
import { Spending } from '../../../hooks';
import { rangeText, runningTotals } from '../../../spendingModel';
import { chartGap, chartHeight, keyClasses } from '../chartClasses';
import { Gridlines } from '../Gridlines';
import { LineKey } from '../LineKey';

interface DayByDayChartProps {
  spending: Spending;
  compact: boolean;
}

// Days between the dates along the bottom: the first that leaves at most six of them
const TICKS = [1, 2, 7, 14, 28, 56, 91];

/*
 * The cycle's spending adding up day by day, against the cycle before. Drawn as an SVG that
 * stretches to fit; the dots and labels sit on top. Hovering, or the arrow keys, give a day's
 * figures.
 */
export const DayByDayChart = ({ spending, compact }: DayByDayChartProps) => {
  const { cycle, before, today } = spending;
  const now = runningTotals(cycle, today);
  const then = before ? runningTotals(before, today) : [];
  const lastDay = daysBetween(cycle.start, cycle.end);
  const days = Math.max(lastDay, then.length - 1, 1);
  const latest = now.length - 1;
  const last = Math.max(latest, then.length - 1);
  const { max, lines } = chartScale([...now, ...then]);
  const { day, isPicked, handlers } = useDayPicker({ days, last, start: latest });

  const left = (index: number) => (index / days) * 100;
  const top = (amount: number) => ((max - amount) / max) * 100;
  // A payment moves it on its day, so the line steps rather than slopes
  const path = (totals: number[]) =>
    totals.map((total, i) => `${i ? `H${left(i) * 10} V` : 'M0 '}${top(total) * 10}`).join(' ');
  const dot = (amount: number) => ({ left: `${left(day)}%`, top: `${top(amount)}%` });
  const every = TICKS.find(step => days / step <= 5) ?? TICKS.at(-1)!;
  const ticks = Array.from({ length: Math.floor(days / every) + 1 }, (_, i) => i * every);

  const names = cycle.current
    ? { now: 'This cycle', then: 'Last cycle' }
    : { now: rangeText(cycle, today), then: 'Cycle before' };
  // Past the end of this cycle there's only the longer one before
  const date = day > lastDay ? null : formatShortDay(addDays(cycle.start, day));
  const dayName = cycle.current && day === latest ? 'Today' : `Day ${day + 1}`;
  const title = date ? `${dayName} · ${date}` : dayName;
  const spoken = [
    title,
    day in now ? `${names.now} ${formatMoney(now[day])}` : null,
    day in then ? `${names.then} ${formatMoney(then[day])}` : null
  ].filter(Boolean);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs font-semibold text-muted">
        <span className={keyClasses}>
          <LineKey />
          {names.now}
        </span>
        {before ? (
          <span className={keyClasses}>
            <LineKey dashed />
            {names.then}
          </span>
        ) : null}
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Spent by each day"
        aria-valuemin={1}
        aria-valuemax={last + 1}
        aria-valuenow={day + 1}
        aria-valuetext={spoken.join(', ')}
        {...handlers}
        className={cn(
          'relative flex-1 touch-pan-y rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-accent',
          chartGap(compact),
          chartHeight(compact)
        )}>
        <Gridlines lines={lines} max={max} compact={compact} />
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id="spending-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.38" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={`${path(now)} V1000 H0 Z`} fill="url(#spending-area)" />
          {then.length ? (
            <path
              d={path(then)}
              className="fill-none stroke-faint [stroke-width:2] [stroke-dasharray:5_5] [vector-effect:non-scaling-stroke]"
            />
          ) : null}
          <path
            d={path(now)}
            className="fill-none stroke-accent [stroke-width:3] [stroke-linejoin:round] [vector-effect:non-scaling-stroke]"
          />
        </svg>
        {isPicked ? (
          <span
            aria-hidden="true"
            style={{ left: `${left(day)}%` }}
            className="absolute inset-y-0 border-l border-border-strong"
          />
        ) : null}
        {isPicked && day in then ? (
          <span
            aria-hidden="true"
            style={dot(then[day])}
            className="absolute -mt-[5px] -ml-[5px] size-2.5 rounded-full border-2 border-surface bg-faint"
          />
        ) : null}
        {day in now ? (
          <span
            aria-hidden="true"
            style={dot(now[day])}
            className="absolute -mt-[7px] -ml-[7px] size-3.5 rounded-full bg-accent shadow-[0_0_0_5px_var(--accent-soft)]"
          />
        ) : null}
        <div
          aria-hidden="true"
          style={
            left(day) > 50
              ? { right: `calc(${100 - left(day)}% + 16px)` }
              : { left: `calc(${left(day)}% + 16px)` }
          }
          className="pointer-events-none absolute bottom-3 flex flex-col gap-1 rounded-[14px] bg-pill-active-bg px-3 py-2 text-xs font-semibold whitespace-nowrap text-pill-active-text shadow-[0_12px_24px_-12px_var(--shadow)]">
          <span className="text-[11px] opacity-70">{title}</span>
          {day in now ? (
            <span className={keyClasses}>
              <LineKey />
              <span className="num text-sm font-extrabold">{formatMoney(now[day])}</span>
            </span>
          ) : null}
          {day in then ? (
            <span className={keyClasses}>
              <LineKey dashed />
              <span className="num">{formatMoney(then[day])}</span>
            </span>
          ) : null}
        </div>
      </div>
      <div aria-hidden="true" className={cn('relative mt-2 h-4', chartGap(compact))}>
        {ticks.map(index => (
          <span
            key={index}
            style={{ left: `${left(index)}%` }}
            className={cn(
              'absolute num text-[11px] font-semibold whitespace-nowrap text-faint',
              index > 0 && '-translate-x-1/2'
            )}>
            {formatDayMonth(addDays(cycle.start, index))}
          </span>
        ))}
      </div>
    </div>
  );
};
