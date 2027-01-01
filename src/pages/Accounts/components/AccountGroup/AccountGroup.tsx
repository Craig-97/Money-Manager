import { ReactNode } from 'react';
import { tileClasses, tileTitle } from '~/components/ui';
import { cn } from '~/lib/cn';

interface AccountGroupProps {
  // Its heading's id, which names the list
  id: string;
  title: string;
  // Across from the heading: the group's total, or a link
  aside?: ReactNode;
  compact: boolean;
  children: ReactNode;
}

/* One kind of account in a tile of its own: to spend from, savings or what's owed */
export const AccountGroup = ({ id, title, aside, compact, children }: AccountGroupProps) => (
  <section aria-labelledby={id} className={cn(tileClasses(compact), compact ? 'p-1.5' : 'gap-1')}>
    <div
      className={cn(
        'flex min-h-11 flex-wrap items-center justify-between gap-x-3',
        compact ? 'px-2.5' : 'px-2'
      )}>
      <h2 id={id} className={tileTitle(compact)}>
        {title}
      </h2>
      <span className={cn('font-extrabold text-muted', compact ? 'text-sm' : 'text-[15px]')}>
        {aside}
      </span>
    </div>
    <div>{children}</div>
  </section>
);
