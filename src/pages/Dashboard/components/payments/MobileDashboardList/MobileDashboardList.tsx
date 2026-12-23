import { MobilePaymentsTile } from '~/components/payments';
import { MobileList, TableFoot } from '~/components/table';
import { SegmentedControl } from '~/components/ui';
import { formatShortDate } from '~/lib/dates';
import { isLaterOneOff, Payment } from '~/lib/payments';
import { tabOptions } from '../../../dashboardModel';
import { Dashboard } from '../../../hooks';
import { EmptyPayments } from '../EmptyPayments';
import { MobileDashboardRow } from '../MobileDashboardRow';
import { footLabel } from '../paymentText';
import { TabTotal } from '../TabTotal';
import { useAddForTab } from '../useAddForTab';

/* Mobile: the payments as a list; Select turns on ticking several at once */
export const MobileDashboardList = ({ dashboard }: { dashboard: Dashboard }) => {
  const { tab, setTab, listed, sort, setSort, cycle, today } = dashboard;
  const add = useAddForTab(tab);
  // A phone's rows only show the date, so Upcoming puts one-offs after payday under a heading
  const isLater = (payment: Payment) => tab === 'upcoming' && isLaterOneOff(payment, cycle);
  const later = listed.filter(isLater);
  const row = (payment: Payment) => (
    <MobileDashboardRow key={payment.id} payment={payment} dashboard={dashboard} />
  );

  return (
    <MobilePaymentsTile
      headingId="payments-title-mobile"
      tour="payments"
      list={dashboard}
      isEmpty={dashboard.isEmpty}
      sort={sort}
      onSort={setSort}
      tabs={
        <SegmentedControl
          aria-label="Payment lists"
          value={tab}
          onValueChange={setTab}
          options={tabOptions(dashboard.payments, { cycle })}
          fullWidth
          className="[&>button]:h-11 [&>button]:px-1.5"
        />
      }>
      {listed.length ? (
        <>
          <MobileList>
            {listed.filter(payment => !isLater(payment)).map(row)}
            {later.length ? (
              <h3 className="px-2.5 pt-4 pb-1.5 text-xs font-extrabold tracking-[0.04em] text-muted uppercase">
                After payday
              </h3>
            ) : null}
            {later.map(row)}
          </MobileList>
          <TableFoot
            label={footLabel(listed, { tab, cycle, payday: formatShortDate(cycle.end, today) })}
            compact>
            <TabTotal dashboard={dashboard} compact />
          </TableFoot>
        </>
      ) : (
        <EmptyPayments tab={tab} onAdd={add} />
      )}
    </MobilePaymentsTile>
  );
};
