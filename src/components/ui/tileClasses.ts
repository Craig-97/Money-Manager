import { cn } from '~/lib/cn';
import { tileLift } from './Tile';

/* A page's tiles for lists, charts and categories: closer in on a phone */
export const tileClasses = (compact: boolean) =>
  cn(
    'flex min-w-0 flex-col rounded-3xl border border-border bg-surface',
    compact ? 'p-3.5' : cn(tileLift, 'p-5')
  );

export const tileTitle = (compact: boolean) =>
  cn('font-extrabold tracking-[-0.02em]', compact ? 'text-base' : 'text-[19px]');
