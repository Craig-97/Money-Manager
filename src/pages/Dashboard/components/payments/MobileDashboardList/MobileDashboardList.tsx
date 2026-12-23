import { Fragment } from 'react';
import { MobilePaymentsTile } from '~/components/payments';
import { MobileList, TableFoot } from '~/components/table';
import { SegmentedControl } from '~/components/ui';
import { formatShortDate } from '~/lib/dates';
import { firstAfterPayday, tabOptions } from '../../../dashboardModel';
import { Dashboard } from '../../../hooks';
import { AfterPaydayHeading } from '../AfterPaydayHeading';
import { EmptyPayments } from '../EmptyPayments';
import { MobileDashboardRow } from '../MobileDashboardRow';
import { footLabel } from '../paymentText';
import { TabTotal } from '../TabTotal';
import { useAddForTab } from '../useAddForTab';

/* Mobile: the payments as a list; Select turns on ticking several at once */
export const MobileDashboardList = ({ dashboard }: { dashboard: Dashboard }) => {
  const { tab, setTab, listed, sort, setSort, cycle, today } = dashboard;
  const add = useAddForTab(tab);
  const afterPayday = firstAfterPayday(listed, { tab, cycle });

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
            {listed.map(payment => (
              <Fragment key={payment.id}>
                {payment === afterPayday ? <AfterPaydayHeading /> : null}
                <MobileDashboardRow payment={payment} dashboard={dashboard} />
              </Fragment>
            ))}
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
