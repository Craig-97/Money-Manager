import { ReactNode } from 'react';
import { cn } from '~/lib/cn';

interface FigureAmountProps {
  figure: string;
  // Before the figure: "≈"
  mark?: ReactNode;
  // After the figure, smaller: "/mo"
  unit?: string;
  unitClassName: string;
}

// How wide a figure's characters are for their size, a little over so that it never quite touches
const PER_CHARACTER = 0.57;
// What the mark takes up, in characters
const MARK = 1.6;

/* A key figure on one line: large, or as large as its card has room for */
export const FigureAmount = ({ figure, mark, unit, unitClassName }: FigureAmountProps) => {
  const width = (figure.length + (mark ? MARK : 0)) * PER_CHARACTER;
  return (
    <div className="@container relative">
      <p
        className="num leading-8 font-extrabold whitespace-nowrap"
        style={{
          fontSize: `clamp(1.125rem, calc((100cqi - ${unit ? '2rem' : '0rem'}) / ${width.toFixed(2)}), 2rem)`
        }}>
        {mark}
        {figure}
        {unit ? (
          <span className={cn('text-sm font-semibold tracking-normal', unitClassName)}>
            {' '}
            {unit}
          </span>
        ) : null}
      </p>
    </div>
  );
};
