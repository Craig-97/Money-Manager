import { ReactNode } from 'react';
import { cn } from '~/lib/cn';
import { tableGridClasses } from '../tableGrid';

interface TableRowProps {
  // The table's grid-cols classes, as its heading row has them
  columns: string;
  // Ticked, so it stays highlighted in place of the hover
  selected?: boolean;
  className?: string;
  // Its cells
  children: ReactNode;
}

/* One row of a desktop table: rounded, highlighted on hover or once it's ticked */
export const TableRow = ({ columns, selected = false, className, children }: TableRowProps) => (
  <div
    role="row"
    className={cn(
      tableGridClasses,
      columns,
      'min-h-[66px] py-1.5 transition-colors',
      selected ? 'bg-accent-soft' : 'hover:bg-hover',
      className
    )}>
    {children}
  </div>
);
