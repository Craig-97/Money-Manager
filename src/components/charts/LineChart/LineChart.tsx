import { useId } from 'react';
import { chartScale } from '~/lib/charts';
import { cn } from '~/lib/cn';
import { formatBalance } from '~/lib/format';
import { usePointPicker } from './usePointPicker';
import { chartGap, chartHeight, keyClasses } from '../chartClasses';
import { Gridlines } from '../Gridlines';
import { LineKey } from '../LineKey';

// A ring on the line, and the same in the key
const ringClasses = 'size-2.5 rounded-full border-2 border-accent bg-surface';

// The share of the chart's height its card takes up, about
const CARD_HEIGHT = 38;

interface Line {
  name: string;
  // An amount for each point, from the first
  amounts: number[];
}

// What a marked point is for: "Car tax" and "−£195.00"
interface MarkNote {
  text: string;
  figure: string;
}

interface LineChartProps {
  // What the chart gives figures for: "Spent by each day"
  label: string;
  // The line the chart is about, and a dashed one to compare it with
  line: Line;
  against?: Line;
  // How many points across, counting from 0, when it goes on past the end of the lines
  width?: number;
  // The point its card shows until one is picked
  start: number;
  // How many points Page Up and Page Down move by
  page: number;
  // The card's heading for a point: "Jan 2028"
  titleOf: (point: number) => string;
  // Labels along the bottom. One at the very end stays inside the chart.
  ticks: { point: number; label: string; atEnd?: boolean }[];
  // Money moving on a day steps; a balance from month to month slopes
  stepped?: boolean;
  // Points to ring on the line, and what for. Its card says what happened there.
  marks?: { name: string; points: { point: number; notes: MarkNote[] }[] };
  compact: boolean;
}

/*
 * A line against a dashed one, with an axis. Drawn as an SVG that stretches to fit; the dots and
 * labels sit on top. Hovering, or the arrow keys, give a point's figures.
 */
export const LineChart = ({
  label,
  line: { name, amounts: now },
  against,
  width: minWidth = 1,
  start,
  page,
  titleOf,
  ticks,
  stepped = false,
  marks,
  compact
}: LineChartProps) => {
  const id = useId();
  const then = against?.amounts ?? [];
  const last = Math.max(now.length, then.length) - 1;
  const width = Math.max(minWidth, last, 1);
  const { min, max, lines } = chartScale([...now, ...then]);
  const { point, isPicked, handlers } = usePointPicker({ width, last, start, page });

  const left = (index: number) => (index / width) * 100;
  const top = (amount: number) => ((max - amount) / (max - min)) * 100;
  const path = (amounts: number[]) =>
    amounts
      .map((amount, i) => {
        const y = top(amount) * 10;
        if (!i) return `M0 ${y}`;
        return stepped ? `H${left(i) * 10} V${y}` : `L${left(i) * 10} ${y}`;
      })
      .join(' ');
  const dot = (amount: number) => ({ left: `${left(point)}%`, top: `${top(amount)}%` });

  const title = titleOf(point);
  const marked = marks?.points.find(mark => mark.point === point)?.notes ?? [];
  const spoken = [
    title,
    point in now ? `${name} ${formatBalance(now[point])}` : null,
    against && point in then ? `${against.name} ${formatBalance(then[point])}` : null,
    ...marked.map(({ text, figure }) => `${text} ${figure}`)
  ].filter(Boolean);

  const onRight = left(point) <= 50;
  // The points the card sits beside
  const beside = Array.from({ length: Math.round(width * (compact ? 0.45 : 0.2)) + 1 }, (_, i) =>
    onRight ? point + i : point - i
  );
  // How much of the lines it would hide along the top or bottom, the chart's own line counting more
  const hidden = (isHidden: (fromTop: number) => boolean) => {
    const count = (amounts: number[]) =>
      beside.filter(index => index in amounts && isHidden(top(amounts[index]))).length;
    return count(now) * 2 + count(then);
  };
  const above = hidden(fromTop => fromTop <= CARD_HEIGHT);
  const isAbove = !stepped && (!above || above < hidden(fromTop => fromTop >= 100 - CARD_HEIGHT));

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs font-semibold text-muted">
        <span className={keyClasses}>
          <LineKey />
          {name}
        </span>
        {against ? (
          <span className={keyClasses}>
            <LineKey dashed />
            {against.name}
          </span>
        ) : null}
        {marks?.points.length ? (
          <span className={keyClasses}>
            <span aria-hidden="true" className={ringClasses} />
            {marks.name}
          </span>
        ) : null}
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={last + 1}
        aria-valuenow={point + 1}
        aria-valuetext={spoken.join(', ')}
        {...handlers}
        className={cn(
          'relative flex-1 touch-pan-y rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-accent',
          chartGap(compact),
          chartHeight(compact)
        )}>
        <Gridlines lines={lines} max={max} min={min} compact={compact} />
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.38" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={`${path(now)} V${top(0) * 10} H0 Z`} fill={`url(#${id})`} />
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
        {marks?.points.map(mark => (
          <span
            key={mark.point}
            aria-hidden="true"
            style={{ left: `${left(mark.point)}%`, top: `${top(now[mark.point])}%` }}
            className={cn('absolute -mt-[5px] -ml-[5px]', ringClasses)}
          />
        ))}
        {isPicked ? (
          <span
            aria-hidden="true"
            style={{ left: `${left(point)}%` }}
            className="absolute inset-y-0 border-l border-border-strong"
          />
        ) : null}
        {isPicked && point in then ? (
          <span
            aria-hidden="true"
            style={dot(then[point])}
            className="absolute -mt-[5px] -ml-[5px] size-2.5 rounded-full border-2 border-surface bg-faint"
          />
        ) : null}
        {point in now ? (
          <span
            aria-hidden="true"
            style={dot(now[point])}
            className="absolute -mt-[7px] -ml-[7px] size-3.5 rounded-full bg-accent shadow-[0_0_0_5px_var(--accent-soft)]"
          />
        ) : null}
        <div
          aria-hidden="true"
          style={
            onRight
              ? { left: `calc(${left(point)}% + 16px)` }
              : { right: `calc(${100 - left(point)}% + 16px)` }
          }
          className={cn(
            'pointer-events-none absolute flex flex-col gap-1 rounded-[14px] bg-pill-active-bg px-3 py-2 text-xs font-semibold whitespace-nowrap text-pill-active-text shadow-[0_12px_24px_-12px_var(--shadow)]',
            isAbove ? 'top-0' : 'bottom-3'
          )}>
          <span className="text-[11px] opacity-70">{title}</span>
          {point in now ? (
            <span className={keyClasses}>
              <LineKey />
              <span className="num text-sm font-extrabold">{formatBalance(now[point])}</span>
            </span>
          ) : null}
          {point in then ? (
            <span className={keyClasses}>
              <LineKey dashed />
              <span className="num">{formatBalance(then[point])}</span>
            </span>
          ) : null}
          {marked.map(({ text, figure }, index) => (
            <span
              key={index}
              className="max-w-[170px] text-[11px] [overflow-wrap:anywhere] whitespace-normal opacity-80">
              {text} <span className="num whitespace-nowrap">{figure}</span>
            </span>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className={cn('relative mt-2 h-4', chartGap(compact))}>
        {ticks.map(tick => (
          <span
            key={tick.point}
            style={{ left: `${left(tick.point)}%` }}
            className={cn(
              'absolute num text-[11px] font-semibold whitespace-nowrap text-faint',
              tick.point > 0 && (tick.atEnd ? '-translate-x-full' : '-translate-x-1/2')
            )}>
            {tick.label}
          </span>
        ))}
      </div>
    </div>
  );
};
