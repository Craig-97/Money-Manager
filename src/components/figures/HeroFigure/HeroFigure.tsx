import { ReactNode } from 'react';
import { HeroTile } from '../../ui';

interface HeroFigureProps {
  title: string;
  figure: ReactNode;
  // After the figure, smaller: "/mo"
  unit?: string;
  // Under the figure, along the bottom
  children?: ReactNode;
}

/* The key figure a page leads with, in the purple card beside the others */
export const HeroFigure = ({ title, figure, unit, children }: HeroFigureProps) => (
  <HeroTile size="sm" as="section" className="min-w-0 gap-3 border border-hero-bg">
    <h2 className="relative flex h-8 items-center text-[13px] font-semibold text-hero-muted">
      {title}
    </h2>
    <p className="relative num text-[32px] leading-none font-extrabold">
      {figure}
      {unit ? (
        <span className="text-sm font-semibold tracking-normal text-hero-muted"> {unit}</span>
      ) : null}
    </p>
    <div className="relative mt-auto text-[13px] font-medium text-hero-muted">{children}</div>
  </HeroTile>
);
