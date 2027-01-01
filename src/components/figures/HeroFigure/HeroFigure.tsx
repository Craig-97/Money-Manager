import { ReactNode } from 'react';
import { HeroTile } from '../../ui';
import { FigureAmount } from '../FigureAmount';

interface HeroFigureProps {
  title: string;
  figure: string;
  // Before the figure: "≈"
  mark?: ReactNode;
  // After the figure, smaller: "/mo"
  unit?: string;
  // Under the figure, along the bottom
  children?: ReactNode;
}

/* The key figure a page leads with, in the purple card beside the others */
export const HeroFigure = ({ title, figure, mark, unit, children }: HeroFigureProps) => (
  <HeroTile size="sm" as="section" className="min-w-0 gap-3 border border-hero-bg">
    <h2 className="relative flex h-8 items-center text-[13px] font-semibold text-hero-muted">
      {title}
    </h2>
    <FigureAmount figure={figure} mark={mark} unit={unit} unitClassName="text-hero-muted" />
    <div className="relative mt-auto text-[13px] font-medium text-hero-muted">{children}</div>
  </HeroTile>
);
