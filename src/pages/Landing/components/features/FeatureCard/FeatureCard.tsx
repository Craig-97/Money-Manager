import { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '~/lib/cn';
import { useReveal } from '../../../hooks';
import { RISE_IN } from '../../landingMotion';

interface FeatureCardProps {
  // Seconds after it reveals, so cards that reveal together follow each other
  delay: number;
  className?: string;
  children: ReactNode;
}

/*
 * A Features card: rises in as it scrolls into view and lifts a little on hover. Its little
 * example's pieces reveal with it (they use the shared variants).
 */
export const FeatureCard = ({ delay, className, children }: FeatureCardProps) => {
  const reduced = useReducedMotion();
  const { ref, shown } = useReveal<HTMLElement>();

  return (
    <motion.article
      ref={ref}
      initial={reduced ? false : 'hidden'}
      animate={shown ? 'shown' : 'hidden'}
      variants={RISE_IN}
      custom={delay}
      className={cn(
        'transition-[translate,border-color] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-border-strong',
        className
      )}>
      {children}
    </motion.article>
  );
};
