import { MobileList, MobileListRow } from '~/components/table';
import { ShowOlder, tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatLongMonthYear, formatShortDay } from '~/lib/dates';
import { formatBalance } from '~/lib/format';
import { Forecast, MONTHS_TITLE_ID } from '../../hooks';
import { BankHolidayTag } from '../BankHolidayTag';
import { ChangeText } from '../ChangeText';
import { NowTag } from '../NowTag';
import { TimingSwitch } from '../TimingSwitch';
import { YearlyPayments } from '../YearlyPayments';

/* Mobile: the balance month by month, a few at a time, before or after each payday */
export const MobileMonths = ({ forecast }: { forecast: Forecast }) => (
  <article aria-labelledby={MONTHS_TITLE_ID} className={cn(tileClasses(true), 'gap-3')}>
    <h2 id={MONTHS_TITLE_ID} className={cn(tileTitle(true), 'px-1')}>
      Month by month
    </h2>
    <TimingSwitch forecast={forecast} fullWidth />
    <MobileList as="ul">
      {forecast.phoneMonths.map(({ month, payday, yearly, isNow, change, balance }) => (
        <MobileListRow as="li" key={month.getTime()} interactive={false} className="py-2">
          <div className="flex min-w-0 grow flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-x-1.5 text-[15px] font-bold">
              {formatLongMonthYear(month)}
              {isNow ? <NowTag className="px-[7px] py-0.5 text-[10px]" /> : null}
            </span>
            <span className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold text-muted">
              {payday ? `Payday ${formatShortDay(payday.date)}` : 'No payday'}
              {payday ? <BankHolidayTag payday={payday} className="h-5 px-2 text-[10px]" /> : null}
            </span>
            <div className="text-xs font-semibold text-muted">
              <YearlyPayments payments={yearly} />
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-0.5">
            <span className="num text-[15px] font-extrabold">{formatBalance(balance)}</span>
            <ChangeText change={change} className="text-xs" />
          </div>
        </MobileListRow>
      ))}
    </MobileList>
    {forecast.showMore ? (
      <ShowOlder label="Show more months" onClick={forecast.showMore} loading={false} />
    ) : null}
  </article>
);
