import { ReactNode } from 'react';
import { MEDIA } from '~/constants';
import { useMediaQuery } from '~/hooks/useMediaQuery';
import { yearPaging } from '~/lib/paging';
import { LoadError, Modal, Pager } from '../../ui';

interface HistoryDialogProps {
  dialog: {
    open: boolean;
    close: () => void;
    // Back to the view it was opened from, if it was
    back?: () => void;
    history: {
      years: number[];
      error?: unknown;
      retry: () => void;
      showYear: (year: number) => void;
    };
    paging: ReturnType<typeof yearPaging>;
    // Loaded, with nothing in it
    empty: boolean;
    // "£4,200.00", then "now · £118.10 interest in 2026"
    summary: { amount: string; rest: string };
  };
  // Whose history it is: "Netflix"
  name: string;
  // What it lists: "payments"
  what: string;
  emptyText: string;
  // The year showing, in columns, on desktop
  table: ReactNode;
  // It and the older years added below it, on a phone
  list: ReactNode;
  footer?: ReactNode;
  // The note under it
  children: ReactNode;
}

/*
 * A payment's or an account's history. On desktop a year at a time, the years paged under the
 * title, which stays put as they scroll; on a phone a sheet of rows.
 */
export const HistoryDialog = ({
  dialog,
  name,
  what,
  emptyText,
  table,
  list,
  footer,
  children
}: HistoryDialogProps) => {
  const isDesktop = useMediaQuery(MEDIA.desktop);
  const { history, paging, summary } = dialog;
  const entries = isDesktop ? table : list;

  return (
    <Modal
      open={dialog.open}
      size="wide"
      onOpenChange={next => (next ? undefined : dialog.close())}
      title={`${name} ${what}`}
      onBack={dialog.back}
      backLabel={`Back to ${name}`}
      subtitle={
        <span className="mt-0.5 flex items-center gap-3">
          <span className="min-w-0 flex-1 text-[13px] font-semibold text-muted">
            <span className="mr-0.5 num font-extrabold text-text">{summary.amount}</span>{' '}
            {summary.rest}
          </span>
          {isDesktop && history.years.length > 1 ? (
            <Pager
              paging={paging}
              onPage={page => history.showYear(paging.yearOf(page))}
              of="year"
            />
          ) : null}
        </span>
      }
      footer={footer}>
      {history.error ? (
        <LoadError message={`Couldn’t load the ${what}`} onRetry={history.retry} />
      ) : dialog.empty ? (
        <p className="py-4 text-center text-sm font-semibold text-muted">{emptyText}</p>
      ) : (
        entries
      )}
      {children}
    </Modal>
  );
};
