import { ReactNode } from 'react';
import { TablePaging } from '~/hooks/useTablePaging';
import { cn } from '~/lib/cn';
import { Payment } from '~/lib/payments';
import { Checkbox, CheckboxHitArea } from '../../../form';
import { BulkActions, BulkPaging } from '../../PaymentControls';
import { bulkActions, PaymentList } from '../paymentList';

interface PaymentTableHeadProps {
  // The select-all checkbox's id, unique on the page
  id: string;
  list: PaymentList;
  // The table's page of payments, when it pages
  table: Pick<TablePaging<Payment>, 'rows' | 'paging'>;
  // The table's grid, which the headings line up with
  rowClassName: string;
  // The column headings between Payment and Amount
  children: ReactNode;
}

/*
 * The table's headings with select all, or the bulk actions once any payment is ticked. Once the
 * table pages, select all ticks the page, and the bulk actions offer every payment from there.
 */
export const PaymentTableHead = ({
  id,
  list,
  table,
  rowClassName,
  children
}: PaymentTableHeadProps) => {
  const { selection } = list;
  const { selectedPayments, allSelected } = selection;
  const paged = table.paging.paged;
  const tickedHere = table.rows.filter(payment => selection.selected.has(payment.id)).length;
  // Paged, the box stands for this page; otherwise for the whole list
  const checked = paged ? table.rows.length > 0 && tickedHere === table.rows.length : allSelected;
  const paging: BulkPaging | undefined = paged
    ? {
        every: allSelected,
        total: table.paging.total,
        offPage: selectedPayments.length - tickedHere,
        canSelectAll: checked && !allSelected,
        onSelectAll: () => selection.selectAll(true),
        onSelectPage: () => selection.selectOnly(table.rows)
      }
    : undefined;
  // Unticking the box clears this page, or everything once every payment is ticked
  const toggle = () => {
    if (!paged) selection.selectAll(!allSelected);
    else if (!checked) selection.setTicked(table.rows, true);
    else if (allSelected) selection.clear();
    else selection.setTicked(table.rows, false);
  };
  const selectAll = (
    <CheckboxHitArea htmlFor={id}>
      <Checkbox
        id={id}
        checked={checked}
        indeterminate={selectedPayments.length > 0 && !checked}
        onChange={toggle}
        aria-label={paged ? 'Select all payments on this page' : 'Select all payments'}
      />
    </CheckboxHitArea>
  );

  return selectedPayments.length ? (
    <BulkActions
      selectAll={selectAll}
      count={selectedPayments.length}
      paging={paging}
      {...bulkActions(list, { done: selection.clear })}
      onClear={selection.clear}
    />
  ) : (
    <div
      role="row"
      className={cn(
        rowClassName,
        'min-h-[52px] text-xs font-bold tracking-[0.04em] text-muted uppercase'
      )}>
      <span role="cell">{selectAll}</span>
      <span role="columnheader">Payment</span>
      {children}
      <span role="columnheader" className="text-right">
        Amount
      </span>
      <span />
    </div>
  );
};
