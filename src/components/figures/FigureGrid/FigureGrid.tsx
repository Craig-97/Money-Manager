import { ReactNode } from 'react';

/*
 * Desktop: a page's four key figures in a row, or two by two when it's narrower. The same height on
 * every page, unless a line wraps.
 */
export const FigureGrid = ({ children }: { children: ReactNode }) => (
  <section
    aria-label="Key figures"
    className="grid gap-4 min-[35rem]:grid-cols-2 min-[68.8125rem]:grid-cols-4 min-[68.8125rem]:[&>*]:min-h-40">
    {children}
  </section>
);
