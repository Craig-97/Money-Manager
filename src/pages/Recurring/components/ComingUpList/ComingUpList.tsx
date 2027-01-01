import { ReactNode } from 'react';

interface ComingUpListProps {
  id: string;
  title: string;
  // Beside the title
  note: ReactNode;
  // Said when there's nothing to list
  empty: string;
  viewAll: { label: string; onClick: () => void } | null;
  // Its rows
  children: ReactNode[];
}

/* One of Coming up's two lists, with its heading and a link to the rest */
export const ComingUpList = ({ id, title, note, empty, viewAll, children }: ComingUpListProps) => (
  <section aria-labelledby={id} className="flex min-w-0 flex-col">
    <div className="flex min-h-9 items-baseline justify-between gap-3 px-1 text-[13px] font-semibold text-muted">
      <h3 id={id}>{title}</h3>
      <p className="text-right text-xs">{note}</p>
    </div>
    {children.length ? (
      <ul className="flex flex-col">{children}</ul>
    ) : (
      <p className="px-1 pt-1 pb-3 text-[13px] font-medium text-muted">{empty}</p>
    )}
    {viewAll ? (
      <button
        type="button"
        onClick={viewAll.onClick}
        className="mt-auto inline-flex h-11 cursor-pointer items-center self-start rounded-full px-3 text-[13px] font-bold text-accent-text hover:bg-hover">
        {viewAll.label}
      </button>
    ) : null}
  </section>
);
