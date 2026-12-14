import { motion, useReducedMotion } from 'motion/react';
import { EASE_OUT } from '../../landingMotion';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

interface OdometerProps {
  // A formatted amount, e.g. £9,175.00
  value: string;
  // Classes for the pence, which are drawn smaller
  penceClassName?: string;
}

/*
 * An amount whose digits roll into place like a car's odometer: each digit is a 0-9 strip that
 * slides. An invisible copy of the digit keeps the width and the text baseline. Screen readers get
 * the plain amount. Needs line-height 1 from its parent.
 */
export const Odometer = ({ value, penceClassName }: OdometerProps) => {
  const reduced = useReducedMotion();
  const point = value.lastIndexOf('.');

  // Keyed from the right, so the pence and units keep their strips when the amount gains a digit
  const renderChars = (text: string) =>
    [...text].map((char, index) => {
      const fromRight = text.length - index;
      if (!/\d/.test(char)) return <span key={fromRight}>{char}</span>;
      return (
        <span key={fromRight} className="relative inline-block overflow-clip">
          <span className="invisible">{char}</span>
          <motion.span
            className="absolute inset-x-0 top-0 flex flex-col"
            initial={reduced ? false : { y: '0em' }}
            animate={{ y: `${-Number(char)}em` }}
            transition={{ duration: 1.3, ease: EASE_OUT, delay: 0.04 * index }}>
            {DIGITS.map(digit => (
              <span key={digit} className="h-[1em]">
                {digit}
              </span>
            ))}
          </motion.span>
        </span>
      );
    });

  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {renderChars(value.slice(0, point))}
        <span className={penceClassName}>{renderChars(value.slice(point))}</span>
      </span>
    </>
  );
};
