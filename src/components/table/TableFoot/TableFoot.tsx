import { ReactNode } from 'react';
import { cn } from '~/lib/cn';

interface TableFootProps {
  // What the list shows: "4 payments before payday · Fri 27 Nov"
  label?: ReactNode;
  // The table's pager, in the label's place once the list runs past a page
  pager?: ReactNode;
  // Under a phone list, in place of a desktop table
  compact?: boolean;
  // On the right: the list's total
  children?: ReactNode;
}

/* Under a table or phone list, past a line: how many it shows or the pager, then its total */
export const TableFoot = ({ label, pager, compact = false, children }: TableFootProps) => (
  <div
    className={cn(
      'flex items-center justify-between gap-3 border-t border-border',
      compact ? 'mt-1 px-2.5 pt-3.5 pb-1.5' : 'mt-2.5 px-4 pt-4 pb-1 pl-5'
    )}>
    {pager ?? (label ? <p className="text-[13px] font-semibold text-muted">{label}</p> : null)}
    {children}
  </div>
);
