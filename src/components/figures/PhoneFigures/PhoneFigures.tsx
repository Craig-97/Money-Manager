import { ReactNode } from 'react';
import { splitFigure } from '~/lib/format';
import { heroPillClasses, HeroTile } from '../../ui';
import { FigureProgress } from '../FigureProgress';

interface PhoneFiguresProps {
  title: string;
  // With its pence, which show smaller: "£2,010.69"
  figure: string;
  // Before the figure: "≈"
  mark?: ReactNode;
  // Across from the title: "After debts"
  pill?: string;
  // How far along the figure is, 0 to 1, as a bar
  progress?: number;
  // Under the figure
  children?: ReactNode;
  // The page's other figures. The unit follows the figure: "/yr".
  others: { title: string; figure: string; unit?: string }[];
}

/* Mobile: a page's key figures in one purple card, the first one large and the rest as rows */
export const PhoneFigures = ({
  title,
  figure,
  mark,
  pill,
  progress,
  children,
  others
}: PhoneFiguresProps) => {
  const [whole, pence] = splitFigure(figure);
  return (
    <HeroTile size="sm" as="section" aria-label="Key figures">
      <div className="relative flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <h2 className="text-[13px] font-semibold text-hero-muted">{title}</h2>
        {pill ? <span className={heroPillClasses}>{pill}</span> : null}
      </div>
      <div className="relative">
        <p className="num text-[40px] leading-none font-extrabold tracking-[-0.04em]">
          {mark}
          {whole}
          <span className="text-[0.5em] text-hero-muted">{pence}</span>
        </p>
        <div className="mt-2 text-[13px] font-semibold text-hero-muted">{children}</div>
        {progress === undefined ? null : (
          <div className="mt-3">
            <FigureProgress share={progress} />
          </div>
        )}
      </div>
      <dl className="relative flex flex-col gap-2.5 rounded-2xl bg-hero-chip px-3.5 py-3 text-[13px]">
        {others.map(other => (
          <div key={other.title} className="flex items-baseline justify-between gap-3">
            <dt className="font-semibold text-hero-muted">{other.title}</dt>
            <dd className="text-right num font-extrabold">
              {other.figure}
              {other.unit ? (
                <span className="text-xs font-semibold tracking-normal text-hero-muted">
                  {' '}
                  {other.unit}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </HeroTile>
  );
};
