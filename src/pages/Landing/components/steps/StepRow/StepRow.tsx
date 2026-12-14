import { ReactNode, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '~/lib/cn';
import { useReveal } from '../../../hooks';
import { cardClasses } from '../../landingClasses';
import { POP_IN, RISE_IN } from '../../landingMotion';

interface StepRowProps {
  index: number;
  title: string;
  text: string;
  preview: ReactNode;
  // Whether this step, and the one after it, have been revealed
  shown: boolean;
  nextShown: boolean;
  isLast: boolean;
  // Tells the list this step has scrolled into view, so it can be revealed in turn
  onSeen: (index: number) => void;
}

// The line between the step numbers. Each row draws its own halves, from its number to its top
// and bottom edges, so the line runs from the first number to the last whatever the card heights.
const trackClasses =
  'absolute left-[19px] w-0.5 bg-border transition-opacity duration-500 md:left-[21px]';

/*
 * One of How it works' steps: its number on the line, and a card with the step's text and a small
 * example. The list decides when it shows; the number pops in, the card rises and the example's
 * pieces follow.
 */
export const StepRow = ({
  index,
  title,
  text,
  preview,
  shown,
  nextShown,
  isLast,
  onSeen
}: StepRowProps) => {
  const reduced = useReducedMotion();
  const { ref, shown: seen } = useReveal<HTMLLIElement>();

  useEffect(() => {
    if (seen) onSeen(index);
  }, [seen, index, onSeen]);

  // A half of the line: grey once this step shows, filling with the accent when `filled`
  const track = (half: 'top' | 'bottom', filled: boolean) => (
    <span
      aria-hidden="true"
      className={cn(
        trackClasses,
        half === 'top' ? '-top-[7px] bottom-1/2' : 'top-1/2 -bottom-[7px]',
        shown ? 'opacity-100' : 'opacity-0'
      )}>
      <motion.span
        className="absolute inset-0 origin-top bg-accent"
        initial={reduced ? false : { scaleY: 0 }}
        animate={{ scaleY: filled ? 1 : 0 }}
        // The top half carries on from where the step before's bottom half finishes
        transition={{ duration: 0.45, ease: [0.45, 0, 0.55, 1], delay: half === 'top' ? 0.4 : 0 }}
      />
    </span>
  );

  return (
    <motion.li
      ref={ref}
      initial={reduced ? false : 'hidden'}
      animate={shown ? 'shown' : 'hidden'}
      className="relative flex items-center gap-3.5 md:gap-[22px]">
      {index > 0 && track('top', shown)}
      {!isLast && track('bottom', nextShown)}
      <motion.span
        variants={POP_IN}
        className={cn(
          'relative inline-flex size-10 shrink-0 items-center justify-center rounded-full text-base font-extrabold md:size-11',
          isLast ? 'bg-income-bg text-income' : 'bg-accent text-on-accent'
        )}>
        {index + 1}
      </motion.span>
      <motion.div
        variants={RISE_IN}
        className={cn(
          cardClasses,
          'flex min-w-0 flex-1 flex-wrap items-center gap-x-9 gap-y-4 p-4 md:pl-[30px]'
        )}>
        <div className="min-w-0 flex-[1_1_300px] md:py-2">
          <h3 className="text-[19px] font-extrabold tracking-[-0.03em] md:text-2xl md:tracking-[-0.035em]">
            {title}
          </h3>
          <p className="mt-1.5 max-w-[520px] text-sm leading-[1.55] font-medium text-muted md:mt-2 md:text-[15px]">
            {text}
          </p>
        </div>
        <div aria-hidden="true" className="min-w-0 flex-[0_1_360px]">
          {preview}
        </div>
      </motion.div>
    </motion.li>
  );
};
