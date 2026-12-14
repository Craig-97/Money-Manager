import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EASE_OUT } from '../../landingMotion';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

// Each digit's strip rolls with a slight overshoot before it settles
const ROLL = { duration: 1.2, ease: [0.2, 1.15, 0.35, 1] } as const;
// Columns widen as the amount grows from £0.00
const WIDEN = { duration: 0.7, ease: EASE_OUT } as const;
// Wider than any digit or comma, so an open column never clips
const OPEN_WIDTH = '0.7em';

interface OdometerProps {
  // A formatted amount, e.g. £9,185.00
  value: string;
  // Classes for the pence, which are drawn smaller
  penceClassName?: string;
  // Seconds to show £0.00 before rolling up to the amount on load
  startDelay?: number;
}

/*
 * An amount whose digits roll into place like a car's odometer: it starts at £0.00, then each
 * digit's 0-9 strip slides to its number while the columns in front widen in. Later changes roll
 * the same way. An invisible copy of each digit keeps the width and the text baseline. Screen
 * readers get the plain amount. Needs line-height 1 from its parent.
 */
export const Odometer = ({ value, penceClassName, startDelay = 0 }: OdometerProps) => {
  const reduced = useReducedMotion();
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setStarted(true), startDelay * 1000);
    return () => clearTimeout(timer);
  }, [startDelay]);

  // Reduced motion shows the amount straight away
  const live = started || Boolean(reduced);
  const point = value.lastIndexOf('.');

  // Keyed from the right, so the pence and units keep their strips when the amount gains a digit.
  // Before it starts, every pound column but the units (and the commas) is closed, showing £0.
  const renderChars = (text: string, { pounds }: { pounds: boolean }) =>
    [...text].map((char, index) => {
      const fromRight = text.length - index;
      const isDigit = /\d/.test(char);
      if (!isDigit && char !== ',') return <span key={fromRight}>{char}</span>;

      const closed = pounds && !live && fromRight > 1;
      return (
        <motion.span
          key={fromRight}
          className="relative inline-block overflow-clip"
          animate={{ maxWidth: closed ? '0em' : OPEN_WIDTH, opacity: closed ? 0 : 1 }}
          transition={WIDEN}>
          {isDigit ? (
            <>
              <span className="invisible">{char}</span>
              <motion.span
                className="absolute inset-x-0 top-0 flex flex-col"
                animate={{ y: `${live ? -Number(char) : 0}em` }}
                transition={ROLL}>
                {DIGITS.map(digit => (
                  <span key={digit} className="h-[1em]">
                    {digit}
                  </span>
                ))}
              </motion.span>
            </>
          ) : (
            char
          )}
        </motion.span>
      );
    });

  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {renderChars(value.slice(0, point), { pounds: true })}
        <span className={penceClassName}>{renderChars(value.slice(point), { pounds: false })}</span>
      </span>
    </>
  );
};
