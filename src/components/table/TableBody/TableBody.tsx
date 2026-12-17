import { ReactNode } from 'react';

/* A desktop table's rows: one line under the headings, then rounded rows 2px apart */
export const TableBody = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col gap-0.5 border-t border-border pt-1.5">{children}</div>
);
