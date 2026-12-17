import { useState } from 'react';
import { pageOf } from '~/lib/paging';

// Rows per page for the payment and debt tables
export const TABLE_SIZES = [10, 25, 50];

interface Options {
  // The rows-per-page choices, smallest first. The first is where it starts.
  sizes: readonly number[];
  // The table's title, brought back into view when the page turns
  headingId: string;
}

/* Brings the table's title back into view if it has scrolled up out of the window */
const showTitle = (headingId: string) => {
  const title = document.getElementById(headingId);
  if (!title || title.getBoundingClientRect().top >= 0) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  title.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
};

/*
 * A desktop table's page and rows per page. The footer's pager only shows once the rows run past
 * one page at the smallest size.
 */
export const useTablePaging = <T>(rows: T[], { sizes, headingId }: Options) => {
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(sizes[0]);
  const paging = pageOf(rows, { size: perPage, page });
  // When rows go and the page shown steps back, remember that page, so new rows don't jump ahead
  if (paging.page !== page) setPage(paging.page);

  return {
    rows: paging.items,
    paging,
    showsPager: rows.length > sizes[0],
    sizes,
    perPage,
    setPage: (next: number) => {
      setPage(next);
      showTitle(headingId);
    },
    setPerPage: (size: number) => {
      setPerPage(size);
      setPage(0);
    },
    // Back to the first page, for a new tab, search, sort or category
    reset: () => setPage(0)
  };
};

export type TablePaging<T = unknown> = ReturnType<typeof useTablePaging<T>>;
