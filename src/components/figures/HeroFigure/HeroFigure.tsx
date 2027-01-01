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
  // Across from the title: "After debts"
  pill?: string;
  // Under the figure, along the bottom
  children?: ReactNode;
}

/* The key figure a page leads with, in the purple card beside the others */
export const HeroFigure = ({ title, figure, mark, unit, pill, children }: HeroFigureProps) => (
  <HeroTile size="sm" as="section" className="min-w-0 gap-3 border border-hero-bg">
    <div className="relative flex min-h-8 flex-wrap items-center justify-between gap-x-2 gap-y-1">
      <h2 className="text-[13px] font-semibold text-hero-muted">{title}</h2>
      {pill ? <span className={heroPillClasses}>{pill}</span> : null}
    </div>
    <FigureAmount figure={figure} mark={mark} unit={unit} unitClassName="text-hero-muted" />
    <div className="relative mt-auto text-[13px] font-medium text-hero-muted">{children}</div>
  </HeroTile>
);
