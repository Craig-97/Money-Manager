import { TablePager } from '~/components/paging';
import { TableFoot } from '~/components/table';
import { formatMoney, plural } from '~/lib/format';
import { Spending } from '../../../hooks';

interface PaidFootProps {
  spending: Spending;
  compact?: boolean;
}

/* Under the payments: how many there are or the pager, and what was spent on them */
export const PaidFoot = ({ spending, compact = false }: PaidFootProps) => {
  const { listed, listedTotal, table } = spending;
  return (
    <TableFoot
      compact={compact}
      label={plural(listed.length, 'payment')}
      pager={
        compact || !table.showsPager ? null : (
          <TablePager table={table} counts="payments" of="payments" />
        )
      }>
      <p className="flex items-baseline gap-2.5 text-[13px] font-semibold text-muted">
        Spent
        <span className="num text-lg font-extrabold text-text">{formatMoney(listedTotal)}</span>
      </p>
    </TableFoot>
  );
};
