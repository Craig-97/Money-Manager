import { motion, useReducedMotion } from 'motion/react';
import { cn } from '~/lib/cn';
import { useReveal } from '../../../hooks';
import {
  AccountsCard,
  DebtsCard,
  ForecastCard,
  HistoryCard,
  PaydayCard,
  RemindersCard
} from '../../features';
import { wrapClasses } from '../../landingClasses';
import { SectionHeading } from '../SectionHeading';

/*
 * The features bento. Its heading fades in word by word, then each card rises in as it scrolls
 * into view (cards beside each other a moment apart) and plays its little example.
 */
export const Features = () => {
  const reduced = useReducedMotion();
  const { ref, shown } = useReveal<HTMLDivElement>();

  return (
    <section id="features" className={cn(wrapClasses, 'flex flex-col pb-14 md:pb-24')}>
      <motion.div
        ref={ref}
        initial={reduced ? false : 'hidden'}
        animate={shown ? 'shown' : 'hidden'}>
        <SectionHeading
          eyebrow="Features"
          title="Everything between one payday and the next."
          className="max-w-[720px]"
        />
      </motion.div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:mt-9 md:gap-4 min-[67.5rem]:grid-cols-4">
        <PaydayCard delay={0} />
        <ForecastCard delay={0.08} />
        <AccountsCard delay={0.16} />
        <DebtsCard delay={0.24} />
        <RemindersCard delay={0} />
        <HistoryCard delay={0.08} />
      </div>
    </section>
  );
};
