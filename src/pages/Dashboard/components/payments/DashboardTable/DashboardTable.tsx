import { Fragment } from 'react';
import { TablePager } from '~/components/paging';
import { PaymentsTile, PaymentTableHead } from '~/components/payments';
import { TableBody, TableFoot } from '~/components/table';
import { SegmentedControl } from '~/components/ui';
import { formatShortDate } from '~/lib/dates';
import { firstAfterPayday, PaymentTab, tabOptions } from '../../../dashboardModel';
import { Dashboard, PAYMENTS_TITLE_ID } from '../../../hooks';
import { AfterPaydayHeading } from '../AfterPaydayHeading';
import { dashboardColumns } from '../dashboardColumns';
import { DashboardRow } from '../DashboardRow';
import { EmptyPayments } from '../EmptyPayments';
import { footLabel } from '../paymentText';
import { TabTotal } from '../TabTotal';
import { useAddForTab } from '../useAddForTab';

// What the pager's range counts on each tab: "1–10 of 34 recurring"
const COUNTS: Record<PaymentTab, string> = {
  upcoming: 'upcoming',
  recurring: 'recurring',
  oneOff: 'one-off'
};

const HEADINGS: Record<PaymentTab, [string, string, string]> = {
  upcoming: ['Type', 'Category', 'Due'],
  recurring: ['Frequency', 'Next due', 'Status'],
  oneOff: ['Type', 'Category', 'Date']
};

/* Desktop: the payments in a table, with tabs, sorting and bulk actions */
export const DashboardTable = ({ dashboard }: { dashboard: Dashboard }) => {
  const { tab, setTab, listed, table, sort, setSort, cycle, today } = dashboard;
  const add = useAddForTab(tab);
  const afterPayday = firstAfterPayday(table.rows, { tab, cycle });
  const [typeHeading, middleHeading, lastHeading] = HEADINGS[tab];

  return (
    <PaymentsTile
      headingId={PAYMENTS_TITLE_ID}
      tour="payments"
      tabs={
        <SegmentedControl
          aria-label="Payment lists"
          value={tab}
          onValueChange={setTab}
          options={tabOptions(dashboard.payments, { cycle })}
        />
      }
      onAdd={add}
      sort={sort}
      onSort={setSort}
      className="col-span-full">
      <div role="table" aria-label="Payments">
        {listed.length || dashboard.selection.selectedPayments.length ? (
          <PaymentTableHead
            id={`select-all-${tab}`}
            list={dashboard}
            table={table}
            columns={dashboardColumns}>
            <span role="columnheader">{typeHeading}</span>
            <span role="columnheader" className="hidden wide:block">
              {middleHeading}
            </span>
            <span role="columnheader">{lastHeading}</span>
          </PaymentTableHead>
        ) : null}

        {listed.length ? (
          <>
            <TableBody>
              {table.rows.map(payment => (
                <Fragment key={payment.id}>
                  {payment === afterPayday ? <AfterPaydayHeading inTable /> : null}
                  <DashboardRow payment={payment} dashboard={dashboard} />
                </Fragment>
              ))}
            </TableBody>
            <TableFoot
              label={footLabel(listed, { tab, cycle, payday: formatShortDate(cycle.end, today) })}
              pager={
                table.showsPager ? (
                  <TablePager table={table} counts={COUNTS[tab]} of="payments" />
                ) : null
              }>
              <TabTotal dashboard={dashboard} />
            </TableFoot>
          </>
        ) : (
          <EmptyPayments tab={tab} onAdd={add} />
        )}
      </div>
    </PaymentsTile>
  );
};
