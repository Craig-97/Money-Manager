import { ChevronDown } from 'lucide-react';
import { KindTag, PaymentFilters, PaymentIcon, PaymentsTile } from '~/components/payments';
import { TableBody, TableHeadRow, TableRow } from '~/components/table';
import { MEDIA } from '~/constants';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { formatShortDate } from '~/lib/dates';
import { categoryLabel } from '~/lib/payments';
import { PAYMENTS_HEADING_ID, Spending } from '../../../hooks';
import { NoPayments } from '../NoPayments';
import { PaidAmount } from '../PaidAmount';
import { PaidDetail } from '../PaidDetail';
import { PaidFoot } from '../PaidFoot';
import { ScopeTabs } from '../ScopeTabs';

// Payment, Type and Category (from 1200px, as MEDIA.spendingColumns), Paid and Amount
const columns =
  'grid-cols-[minmax(0,1fr)_140px_128px] min-[75rem]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(8rem,0.9fr)_128px]';
const wide = 'hidden min-[75rem]:block';

/* Desktop: what was paid, newest first, with search and a category. A payment opens Change category. */
export const PaidTable = ({ spending }: { spending: Spending }) => {
  const { listed, table, today, changeCategory } = spending;
  const hasColumns = useMediaQuery(MEDIA.spendingColumns);

  return (
    <PaymentsTile headingId={PAYMENTS_HEADING_ID} tabs={<ScopeTabs spending={spending} />}>
      <PaymentFilters filters={spending} />
      {listed.length ? (
        <div role="table" aria-label="Payments">
          <TableHeadRow columns={columns}>
            <span role="columnheader">Payment</span>
            <span role="columnheader" className={wide}>
              Type
            </span>
            <span role="columnheader" className={wide}>
              Category
            </span>
            <span role="columnheader">Paid</span>
            <span role="columnheader" className="pr-2 text-right">
              Amount
            </span>
          </TableHeadRow>
          <TableBody>
            {table.rows.map(payment => (
              <TableRow key={payment.id} columns={columns}>
                <span role="cell" className="flex min-w-0 items-center gap-3">
                  <PaymentIcon
                    payment={payment}
                    grey={payment.counts === 'saved'}
                    className="size-[38px] rounded-xl text-sm"
                  />
                  <span className="min-w-0 py-2">
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={() => changeCategory.openFor(payment)}
                      className="-my-[11px] block max-w-full cursor-pointer rounded-lg py-[11px] text-left text-[15px] leading-[22px] font-bold [overflow-wrap:anywhere] hover:text-accent-text hover:underline hover:underline-offset-3">
                      {payment.name}
                    </button>
                    <PaidDetail payment={payment} hasColumns={hasColumns} />
                  </span>
                </span>
                <span role="cell" className={wide}>
                  <KindTag payment={payment} />
                </span>
                <span role="cell" className={wide}>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={`Change category for ${payment.name}, ${categoryLabel(payment.category)}`}
                    onClick={() => changeCategory.openFor(payment)}
                    className="-ml-2.5 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-transparent px-2.5 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:border-border-strong hover:bg-surface hover:text-text">
                    {categoryLabel(payment.category)}
                    <ChevronDown size={15} className="shrink-0" aria-hidden="true" />
                  </button>
                </span>
                <span role="cell" className="text-sm font-semibold">
                  {formatShortDate(payment.date, today)}
                </span>
                <span role="cell" className="pr-2 text-right">
                  <PaidAmount payment={payment} />
                </span>
              </TableRow>
            ))}
          </TableBody>
          <PaidFoot spending={spending} />
        </div>
      ) : (
        <NoPayments spending={spending} />
      )}
    </PaymentsTile>
  );
};
