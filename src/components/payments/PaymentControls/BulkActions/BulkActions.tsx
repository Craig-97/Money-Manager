import { ReactNode } from 'react';
import { Check, Trash } from 'lucide-react';
import { Button } from '../../../ui';

// When the table pages: ticks out of sight, and a way to widen to every payment or back to the page
export interface BulkPaging {
  // Every listed payment is ticked
  every: boolean;
  // How many are listed across every page
  total: number;
  // How many ticked payments are on other pages
  offPage: number;
  // The whole page is ticked, so ticking all of them is the next step
  canSelectAll: boolean;
  onSelectAll: () => void;
  onSelectPage: () => void;
}

export interface BulkActionsProps {
  // The select all checkbox, which stays in place as the row changes
  selectAll: ReactNode;
  count: number;
  onPay: () => void;
  onDelete: () => void;
  onClear: () => void;
  paging?: BulkPaging;
}

/* Desktop: takes the place of the column headings while payments are ticked */
export const BulkActions = ({
  selectAll,
  count,
  onPay,
  onDelete,
  onClear,
  paging
}: BulkActionsProps) => (
  <div
    role="row"
    className="flex min-h-[52px] flex-wrap items-center gap-2.5 rounded-2xl bg-accent-soft px-2">
    {selectAll}
    <p className="mr-1.5 num text-sm font-extrabold text-accent-text">
      {paging?.every ? `All ${paging.total} selected` : `${count} selected`}
      {paging && paging.offPage > 0 && !paging.every ? (
        <span className="font-semibold"> · {paging.offPage} on other pages</span>
      ) : null}
    </p>
    <span aria-hidden="true" className="h-6 w-px bg-border-strong" />
    <Button variant="solid" className="text-[13px]" onClick={onPay}>
      <Check size={16} strokeWidth={2.5} aria-hidden="true" />
      Mark as paid
    </Button>
    <Button variant="danger" className="text-[13px]" onClick={onDelete}>
      <Trash size={16} aria-hidden="true" />
      Delete
    </Button>
    <span className="ml-auto flex flex-wrap items-center gap-1">
      {paging?.canSelectAll ? (
        <Button variant="ghost" onClick={paging.onSelectAll} className="text-[13px]">
          Select all {paging.total} payments
        </Button>
      ) : null}
      {paging?.every ? (
        <Button variant="ghost" onClick={paging.onSelectPage} className="text-[13px]">
          Select this page only
        </Button>
      ) : null}
      <Button variant="ghost" onClick={onClear} className="text-[13px]">
        Clear
      </Button>
    </span>
  </div>
);
