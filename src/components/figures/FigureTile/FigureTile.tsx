import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import { Tile } from '../../ui';
import { FigureAmount } from '../FigureAmount';

interface FigureTileProps {
  Icon: LucideIcon;
  title: string;
  figure: string;
  // Colours the figure as money in or out
  tone?: 'income' | 'expense';
  // After the figure, smaller: "/yr"
  unit?: string;
  // Under the figure, along the bottom
  children?: ReactNode;
}

const TONES = { income: 'text-income', expense: 'text-expense' };

/* One of the key figures: what it is, how much, and a line about it */
export const FigureTile = ({ Icon, title, figure, tone, unit, children }: FigureTileProps) => (
  <Tile className="gap-3 md:gap-3 md:p-5">
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-2 text-muted">
        <Icon size={16} />
      </span>
      <h2 className="text-[13px] leading-4 font-semibold text-muted">{title}</h2>
    </div>
    <div className={tone && TONES[tone]}>
      <FigureAmount figure={figure} unit={unit} unitClassName="text-muted" />
    </div>
    <div className="mt-auto text-[13px] font-medium text-muted">{children}</div>
  </Tile>
);
