import { ReactNode } from 'react';
import { ShowOlder, Skeleton } from '../../ui';

interface HistoryListProps<T> {
  // Newest first
  months: { label: string; entries: T[] }[];
  history: {
    loading: boolean;
    hasOlder: boolean;
    loadingMore: boolean;
    showOlder: () => Promise<void>;
  };
  // "Show older payments"
  olderLabel: string;
  // What's in an entry's row
  children: (entry: T) => ReactNode;
}

/* A phone's version of a history: by month, each in a row, with older years added below on asking */
export const HistoryList = <T extends { id: string }>({
  months,
  history,
  olderLabel,
  children
}: HistoryListProps<T>) => {
  if (history.loading) {
    return (
      <div aria-busy="true" className="flex flex-col gap-0.5">
        {[0, 1, 2].map(row => (
          <div key={row} className="flex min-h-[68px] items-center gap-3">
            <Skeleton className="h-[46px] w-[52px] rounded-[14px]" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-4 w-[45%]" />
              <Skeleton className="h-3 w-[60%]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {months.map(month => (
        <section key={month.label} aria-label={month.label}>
          <h3 className="pt-2.5 pb-1 text-xs font-bold tracking-[0.06em] text-muted uppercase">
            {month.label}
          </h3>
          <ul className="flex flex-col gap-0.5">
            {month.entries.map(entry => (
              <li key={entry.id} className="flex min-h-[68px] items-center gap-3 py-2">
                {children(entry)}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {history.hasOlder ? (
        <ShowOlder
          label={olderLabel}
          onClick={() => void history.showOlder()}
          loading={history.loadingMore}
        />
      ) : null}
    </div>
  );
};
