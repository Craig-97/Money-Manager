import { TablePager } from '~/components/paging';
import { SegmentedControl, tileLift } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatShortDay } from '~/lib/dates';
import { formatBalance, formatMoney } from '~/lib/format';
import { signedMoney, TABLE_MONTHS } from '../../../forecastModel';
import { Forecast, MONTH_TABLE_TITLE_ID } from '../../../hooks';
import { BankHolidayTag } from '../BankHolidayTag';
import { ChangeTag } from '../ChangeTag';
import { NowTag } from '../NowTag';

const TIMING = [
  { value: 'before', label: 'Before payday' },
  { value: 'after', label: 'After payday' }
] as const;

const gridClasses =
  'grid grid-cols-[minmax(0,1.3fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.8fr)] items-center gap-4 rounded-2xl px-4';

/* The balance month by month for two years, before or after each payday */
export const MonthTable = ({
  forecast,
  compact = false
}: {
  forecast: Forecast;
  compact?: boolean;
}) => {
  const { rows, table, afterPayday, setAfterPayday, spend, net } = {
    ...forecast,
    net: forecast.projection.net
  };
  const timing = (
    <SegmentedControl
      aria-label="Balance timing"
      size="lg"
      value={afterPayday ? 'after' : 'before'}
      onValueChange={value => setAfterPayday(value === 'after')}
      options={[...TIMING]}
      fullWidth={compact}
    />
  );

  return (
    <section
      className={cn(
        tileLift,
        'flex flex-col gap-3 rounded-3xl border border-border bg-surface',
        compact ? 'px-4 pt-5 pb-4' : 'px-5 pt-6 pb-5'
      )}>
      <div
        className={cn(
          'flex justify-between gap-4 px-1',
          compact ? 'items-baseline' : 'flex-wrap items-center pb-2'
        )}>
        <div>
          <h2
            id={MONTH_TABLE_TITLE_ID}
            className="scroll-mt-6 text-[17px] font-extrabold tracking-[-0.02em] md:text-lg">
            Month by month
          </h2>
          {compact ? null : (
            <p className="mt-1 text-[13px] text-muted">
              {TABLE_MONTHS}-month projection at{' '}
              <span className="num font-bold text-text">{formatMoney(spend, { whole: true })}</span>
              /mo spend
            </p>
          )}
        </div>
        {compact ? (
          <span className="num text-xs font-semibold text-muted">{TABLE_MONTHS} months</span>
        ) : (
          timing
        )}
      </div>
      {compact ? timing : null}

      {compact ? (
        // As the other phone lists: rounded rows, 2px apart, with no lines between them
        <ul className="flex flex-col gap-0.5">
          {rows.map(row => (
            <li
              key={row.month}
              className="flex min-h-[68px] items-center gap-3 rounded-[18px] px-2.5">
              <div className="flex min-w-0 grow flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-[15px] font-bold">
                  {row.month}
                  {row.isNow ? <NowTag className="px-[7px] py-0.5 text-[10px]" /> : null}
                </span>
                <span className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted">
                  Payday {row.payday ? formatShortDay(row.payday) : '—'}
                  <BankHolidayTag row={row} className="h-5 px-2 text-[10px]" />
                </span>
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <span className="num text-[15px] font-extrabold">{formatBalance(row.balance)}</span>
                <ChangeTag row={row} className="px-2 py-[3px] text-[11px]" />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div role="table" aria-label="Month by month">
          <div
            role="row"
            className={cn(
              gridClasses,
              'min-h-[52px] text-xs font-bold tracking-[0.04em] text-muted uppercase'
            )}>
            <span role="columnheader">Month</span>
            <span role="columnheader">Payday</span>
            <span role="columnheader" className="text-right">
              Balance
            </span>
            <span role="columnheader" className="text-right">
              Growth
            </span>
          </div>
          {/* As the payment and debt tables: one line under the headings, rounded rows */}
          <div className="flex flex-col gap-0.5 border-t border-border pt-1.5">
            {table.rows.map(row => (
              <div
                key={row.month}
                role="row"
                className={cn(gridClasses, 'min-h-[66px] transition-colors hover:bg-hover')}>
                <span role="cell" className="flex min-w-0 items-center gap-2 text-[15px] font-bold">
                  {row.month}
                  {row.isNow ? <NowTag className="px-2 py-[3px] text-[11px]" /> : null}
                </span>
                <span
                  role="cell"
                  className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold text-muted">
                  {row.payday ? formatShortDay(row.payday) : '—'}
                  <BankHolidayTag row={row} className="h-[22px] px-[9px] text-[11px]" />
                </span>
                <span role="cell" className="text-right num text-[15px] font-extrabold">
                  {formatBalance(row.balance)}
                </span>
                <span role="cell" className="text-right">
                  <ChangeTag row={row} className="px-2.5 py-1 text-xs" />
                </span>
              </div>
            ))}
          </div>
          {table.showsPager ? (
            <div className="mt-2.5 flex items-center border-t border-border px-4 pt-4 pb-1 pl-5">
              <TablePager table={table} counts="months" of="months" />
            </div>
          ) : null}
        </div>
      )}
      <span className="sr-only">Each month changes by {signedMoney(net)}</span>
    </section>
  );
};
