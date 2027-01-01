import { ReactNode } from 'react';
import { heroPillClasses, HeroTile } from '../../ui';
import { FigureAmount } from '../FigureAmount';

interface HeroFigureProps {
  title: string;
  figure: string;
  // Before the figure: "≈"
  mark?: ReactNode;
  // After the figure, smaller: "/mo"
  unit?: string;
  // Across from the title, where there's room: "After debts"
  pill?: string;
  // Under the figure, along the bottom
  children?: ReactNode;
}

/* The key figure a page leads with, in the purple card beside the others */
export const HeroFigure = ({ title, figure, mark, unit, pill, children }: HeroFigureProps) => (
  <HeroTile size="sm" as="section" className="min-w-0 gap-3 border border-hero-bg">
    {/* A pill with no room beside the title wraps out of sight, so the figure stays level with the
        other cards. The line under the figure says the same. */}
    <div className="relative flex h-8 flex-wrap items-center justify-between gap-x-2 overflow-hidden">
      <h2 className="flex h-8 items-center text-[13px] font-semibold text-hero-muted">{title}</h2>
      {pill ? <span className={heroPillClasses}>{pill}</span> : null}
    </div>
    <FigureAmount figure={figure} mark={mark} unit={unit} unitClassName="text-hero-muted" />
    <div className="relative mt-auto text-[13px] font-medium text-hero-muted">{children}</div>
  </HeroTile>
);
