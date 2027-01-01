import { Plus } from 'lucide-react';
import { TablePager } from '~/components/paging';
import { TableBody, TableFoot, TableHeadRow } from '~/components/table';
import { Button, tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';
import { formatMoney, plural } from '~/lib/format';
import { usePaymentDialogStore } from '~/state/paymentDialog';
import { Debts, DEBTS_TITLE_ID } from '../../hooks';
import { DebtRow, debtColumns } from '../DebtRow';
import { DebtSortMenu } from '../DebtSortMenu';

/* Desktop: every debt, sortable, with what they cost a month and what's left under them */
export const DebtsTable = ({ debts }: { debts: Debts }) => {
  const { sorted, table, sort, setSort, totals } = debts;
  const openAddDebt = usePaymentDialogStore(s => s.openAddDebt);
  const count = plural(sorted.length, 'debt');

  return (
    <article aria-labelledby={DEBTS_TITLE_ID} className={cn(tileClasses(false), 'gap-3.5')}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <h2 id={DEBTS_TITLE_ID} className={cn(tileTitle(false), 'scroll-mt-6')}>
          Your debts
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={openAddDebt}
            aria-label="Add a debt"
            className="text-[13px] text-accent-text">
            <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
            Add
          </Button>
          <DebtSortMenu sort={sort} onSort={setSort} />
        </div>
      </div>

      <div role="table" aria-label="Debts">
        <TableHeadRow columns={debtColumns}>
          <span role="columnheader">Debt</span>
          <span role="columnheader">APR</span>
          <span role="columnheader" className="hidden min-[85rem]:block">
            Monthly
          </span>
          <span role="columnheader">Paid off</span>
          <span role="columnheader" className="text-right">
            Left
          </span>
          <span role="columnheader" className="hidden pl-8 min-[85rem]:block">
            Cleared
          </span>
          <span />
        </TableHeadRow>
        <TableBody>
          {table.rows.map(debt => (
            <DebtRow key={debt.id} debt={debt} debts={debts} />
          ))}
        </TableBody>
        <TableFoot
          label={
            <>
              {count} · {formatMoney(totals.monthly, { whole: true })} a month
            </>
          }
          pager={table.showsPager ? <TablePager table={table} counts="debts" of="debts" /> : null}>
          <p className="flex items-baseline gap-2.5">
            <span className="text-[13px] font-semibold text-muted">Left to pay</span>
            <span className="num text-xl font-extrabold text-expense">
              {formatMoney(totals.left)}
            </span>
          </p>
        </TableFoot>
      </div>
    </article>
  );
};
