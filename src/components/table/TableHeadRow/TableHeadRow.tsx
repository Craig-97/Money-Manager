import { ReactNode } from 'react';
import { cn } from '~/lib/cn';
import { tableGridClasses } from '../tableGrid';

interface TableHeadRowProps {
  // The table's grid-cols classes, which the rows use too
  columns: string;
  className?: string;
  // The column headings
  children: ReactNode;
}

/* A desktop table's column headings, in the rows' grid */
export const TableHeadRow = ({ columns, className, children }: TableHeadRowProps) => (
  <div
    role="row"
    className={cn(
      tableGridClasses,
      columns,
      'min-h-[52px] text-xs font-bold tracking-[0.04em] text-muted uppercase',
      className
    )}>
    {children}
  </div>
);
