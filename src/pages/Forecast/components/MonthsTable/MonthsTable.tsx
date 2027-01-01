import { TablePager } from '~/components/paging';
import { TableBody, TableFoot, TableHeadRow, TableRow } from '~/components/table';
import { tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatLongMonthYear, formatShortDay } from '~/lib/dates';
import { formatBalance } from '~/lib/format';
import { Forecast, MONTHS_TITLE_ID } from '../../hooks';
import { BankHolidayTag } from '../BankHolidayTag';
import { ChangeText } from '../ChangeText';
import { NowTag } from '../NowTag';
import { TimingSwitch } from '../TimingSwitch';
import { YearlyPayments } from '../YearlyPayments';

const columns =
  'grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1.1fr)]';
// With no checkbox or menu at the ends, its cells sit further apart and further in
const spacing = 'gap-4 px-4';

/* Desktop: the balance month by month for two years, before or after each payday */
export const MonthsTable = ({ forecast }: { forecast: Forecast }) => {
  const { table, projection } = forecast;

  return (
    <article aria-labelledby={MONTHS_TITLE_ID} className={cn(tileClasses(false), 'gap-3.5')}>
      <div className="flex flex-wrap items-center gap-4 px-1">
        <h2 id={MONTHS_TITLE_ID} className={cn(tileTitle(false), 'scroll-mt-6')}>
          Month by month
        </h2>
        <TimingSwitch forecast={forecast} />
      </div>
      <div role="table" aria-label="Month by month">
        <TableHeadRow columns={columns} className={spacing}>
          <span role="columnheader">Month</span>
          <span role="columnheader">Payday</span>
          <span role="columnheader">Quarterly and yearly</span>
          <span role="columnheader" className="text-right">
            Change
          </span>
          <span role="columnheader" className="text-right">
            Balance
          </span>
        </TableHeadRow>
        <TableBody>
          {table.rows.map(({ month, payday, yearly, isNow, change, balance }) => (
            <TableRow key={month.getTime()} columns={columns} className={spacing}>
              <span
                role="cell"
                className="flex min-w-0 flex-wrap items-center gap-x-2 text-[15px] font-bold">
                {formatLongMonthYear(month)}
                {isNow ? <NowTag className="px-2 py-[3px] text-[11px]" /> : null}
              </span>
              <span
                role="cell"
                className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-muted">
                {payday ? (
                  <>
                    {formatShortDay(payday.date)}
                    <BankHolidayTag payday={payday} className="h-[22px] px-[9px] text-[11px]" />
                  </>
                ) : (
                  'No payday'
                )}
              </span>
              <span role="cell" className="min-w-0 text-sm font-medium text-muted">
                <YearlyPayments payments={yearly} />
              </span>
              <span role="cell" className="text-right">
                <ChangeText change={change} className="text-sm" />
              </span>
              <span
                role="cell"
                className="text-right num text-[15px] font-extrabold whitespace-nowrap">
                {formatBalance(balance)}
              </span>
            </TableRow>
          ))}
        </TableBody>
        <TableFoot pager={<TablePager table={table} counts="months" of="months" />}>
          <p className="flex flex-wrap items-baseline gap-x-2.5">
            <span className="text-[13px] font-semibold text-muted">
              In 12 months, before payday
            </span>
            <span className="num text-xl font-extrabold">{formatBalance(projection.inAYear)}</span>
          </p>
        </TableFoot>
      </div>
    </article>
  );
};
