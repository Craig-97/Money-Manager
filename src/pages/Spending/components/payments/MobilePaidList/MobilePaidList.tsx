import { PaymentIcon } from '~/components/payments';
import { MobileList, MobileListRow } from '~/components/table';
import { ShowOlder, tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatShortDate, isSameDay, toIsoDate } from '~/lib/dates';
import { PAYMENTS_HEADING_ID, Spending } from '../../../hooks';
import { PaidPayment } from '../../../spendingModel';
import { NoPayments } from '../NoPayments';
import { PaidAmount } from '../PaidAmount';
import { PaidDetail } from '../PaidDetail';
import { PaidFoot } from '../PaidFoot';
import { ScopeTabs } from '../ScopeTabs';

/* The payments, which come newest first, a day at a time */
const byDay = (payments: PaidPayment[]) => {
  const days: PaidPayment[][] = [];
  for (const payment of payments) {
    const day = days.at(-1);
    if (day && isSameDay(day[0].date, payment.date)) day.push(payment);
    else days.push([payment]);
  }
  return days;
};

/* Mobile: what was paid, newest first, under the day it went out. Tapping one opens Change category. */
export const MobilePaidList = ({ spending }: { spending: Spending }) => {
  const { listed, phoneList, hasMore, showMore, today, changeCategory } = spending;

  return (
    <article aria-labelledby={PAYMENTS_HEADING_ID} className={cn(tileClasses(true), 'gap-2 p-3')}>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 pl-2">
        <h2 id={PAYMENTS_HEADING_ID} className={cn('scroll-mt-4', tileTitle(true))}>
          Payments
        </h2>
        <ScopeTabs spending={spending} />
      </div>
      {listed.length ? (
        <>
          {byDay(phoneList).map(payments => (
            <section key={toIsoDate(payments[0].date)}>
              <h3 className="px-2.5 pt-2 pb-1 text-xs font-bold tracking-[0.06em] text-muted uppercase">
                {isSameDay(payments[0].date, today)
                  ? 'Today'
                  : formatShortDate(payments[0].date, today)}
              </h3>
              <MobileList>
                {payments.map(payment => (
                  <MobileListRow
                    key={payment.id}
                    as="button"
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => changeCategory.openFor(payment)}
                    className="w-full cursor-pointer text-left">
                    <PaymentIcon
                      payment={payment}
                      grey={payment.counts === 'saved'}
                      className="size-10 rounded-[13px] text-[15px]"
                    />
                    <span className="min-w-0 flex-1 py-2">
                      <span className="text-[15px] font-bold [overflow-wrap:anywhere]">
                        {payment.name}
                      </span>
                      <PaidDetail payment={payment} />
                    </span>
                    <PaidAmount payment={payment} />
                  </MobileListRow>
                ))}
              </MobileList>
            </section>
          ))}
          {hasMore ? (
            <ShowOlder label="Show more payments" onClick={showMore} loading={false} />
          ) : null}
          <PaidFoot spending={spending} compact />
        </>
      ) : (
        <NoPayments spending={spending} />
      )}
    </article>
  );
};
