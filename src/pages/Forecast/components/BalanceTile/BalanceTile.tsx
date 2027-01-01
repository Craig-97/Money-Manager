import { useState } from 'react';
import { LineChart } from '~/components/charts';
import { SegmentedControl, tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatMoney } from '~/lib/format';
import { balanceChart, TABLE_MONTHS, YEAR } from '../../forecastModel';
import { Forecast } from '../../hooks';

const AHEAD = [
  { value: '12', label: '12 months' },
  { value: '24', label: '24 months' }
] as const;

/* Where the balance goes at the monthly spend, against spending on recurring payments alone */
export const BalanceTile = ({ forecast, compact }: { forecast: Forecast; compact: boolean }) => {
  const [ahead, setAhead] = useState<'12' | '24'>('12');
  const last = ahead === '12' ? YEAR : TABLE_MONTHS;
  const { months, projection, spend } = forecast;
  const chart = balanceChart({ months, projection }, { last, compact });

  return (
    <section aria-labelledby="balance-title" className={cn(tileClasses(compact), 'gap-4')}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-1">
        <div>
          <h2 id="balance-title" className={tileTitle(compact)}>
            Your balance
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-muted">The day before each payday</p>
        </div>
        <SegmentedControl
          aria-label="How far ahead"
          value={ahead}
          onValueChange={setAhead}
          options={[...AHEAD]}
        />
      </div>
      {/* Looking further ahead starts from its own last month */}
      <LineChart
        key={ahead}
        label="Your balance before each payday"
        line={{
          name: `Spending ${formatMoney(spend, { whole: true })} a month`,
          amounts: chart.atSpend
        }}
        against={{ name: 'Recurring only', amounts: chart.recurringOnly }}
        marks={{ name: 'Quarterly or yearly payment', points: chart.marks }}
        start={last}
        page={YEAR / 2}
        titleOf={chart.titleOf}
        ticks={chart.ticks}
        compact={compact}
      />
      {chart.marks.length ? (
        <p className="border-t border-border px-1 pt-3 text-xs font-semibold text-muted">
          Quarterly and yearly payments come off in the month they&rsquo;re due.
        </p>
      ) : null}
    </section>
  );
};
