import { LineChart } from '~/components/charts';
import { addDays, daysBetween, formatDayMonth, formatShortDay } from '~/lib/dates';
import { Spending } from '../../../hooks';
import { rangeText, runningTotals } from '../../../spendingModel';

interface DayByDayChartProps {
  spending: Spending;
  compact: boolean;
}

// Days between the dates along the bottom: the first that leaves at most six of them
const TICKS = [1, 2, 7, 14, 28, 56, 91];

/* The cycle's spending adding up day by day, against the cycle before */
export const DayByDayChart = ({ spending, compact }: DayByDayChartProps) => {
  const { cycle, before, today } = spending;
  const now = runningTotals(cycle, today);
  const then = before ? runningTotals(before, today) : [];
  const lastDay = daysBetween(cycle.start, cycle.end);
  const days = Math.max(lastDay, then.length - 1, 1);
  const latest = now.length - 1;
  const every = TICKS.find(step => days / step <= 5) ?? TICKS.at(-1)!;
  const names = cycle.current
    ? { now: 'This cycle', then: 'Last cycle' }
    : { now: rangeText(cycle, today), then: 'Cycle before' };

  const titleOf = (day: number) => {
    const name = cycle.current && day === latest ? 'Today' : `Day ${day + 1}`;
    // Past the end of this cycle there's only the longer one before
    return day > lastDay ? name : `${name} · ${formatShortDay(addDays(cycle.start, day))}`;
  };

  return (
    <LineChart
      label="Spent by each day"
      line={{ name: names.now, amounts: now }}
      against={before ? { name: names.then, amounts: then } : undefined}
      width={days}
      start={latest}
      page={7}
      titleOf={titleOf}
      ticks={Array.from({ length: Math.floor(days / every) + 1 }, (_, i) => ({
        point: i * every,
        label: formatDayMonth(addDays(cycle.start, i * every))
      }))}
      stepped
      compact={compact}
    />
  );
};
