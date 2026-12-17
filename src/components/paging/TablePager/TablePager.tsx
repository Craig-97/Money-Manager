import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Select } from '~/components/form';
import { IconButton } from '~/components/ui';
import { TablePaging } from '~/hooks/useTablePaging';

interface TablePagerProps {
  table: Pick<TablePaging, 'paging' | 'sizes' | 'perPage' | 'setPage' | 'setPerPage'>;
  // What the range counts: "recurring" in "1–10 of 34 recurring"
  counts: string;
  // What the buttons step through, for their names: "Previous payments"
  of: string;
}

/*
 * In a desktop table's footer row, on the left: previous and next, the range, then rows per page.
 * The same on every table that pages.
 */
export const TablePager = ({ table, counts, of }: TablePagerProps) => {
  const { paging, sizes, perPage } = table;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <IconButton
        variant="outline"
        size="sm"
        aria-label={`Previous ${of}`}
        disabled={!paging.hasPrev}
        onClick={() => table.setPage(paging.page - 1)}
        className="disabled:cursor-default disabled:opacity-40">
        <ChevronLeft size={16} aria-hidden="true" />
      </IconButton>
      <IconButton
        variant="outline"
        size="sm"
        aria-label={`Next ${of}`}
        disabled={!paging.hasNext}
        onClick={() => table.setPage(paging.page + 1)}
        className="disabled:cursor-default disabled:opacity-40">
        <ChevronRight size={16} aria-hidden="true" />
      </IconButton>
      <span aria-live="polite" className="mx-1 num text-[13px] font-semibold text-muted">
        {paging.label} {counts}
      </span>
      <Select
        variant="compact"
        side="top"
        aria-label={`Rows per page, ${perPage}`}
        value={String(perPage)}
        onValueChange={value => table.setPerPage(Number(value))}
        options={sizes.map(size => ({ value: String(size), label: String(size) }))}
        className="ml-2"
      />
    </div>
  );
};
