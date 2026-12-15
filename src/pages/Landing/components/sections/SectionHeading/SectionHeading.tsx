import { Fragment } from 'react';
import { motion } from 'motion/react';
import { cn } from '~/lib/cn';
import { eyebrowClasses, h2Classes } from '../../landingClasses';
import { BLUR_IN, RISE_IN } from '../../landingMotion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  // Words of the title drawn in the accent colour
  accentWords?: string[];
  className?: string;
}

const WORD_START = 0.15;
const WORD_STAGGER = 0.09;

/*
 * A section's accent label and heading. Inside a block revealed with animate="shown", the label
 * rises in and the heading's words fade in from a blur one after another.
 */
export const SectionHeading = ({
  eyebrow,
  title,
  accentWords = [],
  className
}: SectionHeadingProps) => (
  <div className={cn('flex flex-col', className)}>
    <motion.span variants={RISE_IN} className={eyebrowClasses}>
      {eyebrow}
    </motion.span>
    <h2 className={cn(h2Classes, 'mt-3.5 md:mt-4')}>
      {title.split(' ').map((word, index) => (
        // Words can repeat, so their place keys them
        <Fragment key={index}>
          {index > 0 && ' '}
          <motion.span
            variants={BLUR_IN}
            custom={WORD_START + index * WORD_STAGGER}
            className={cn('inline-block', accentWords.includes(word) && 'text-accent')}>
            {word}
          </motion.span>
        </Fragment>
      ))}
    </h2>
  </div>
);
