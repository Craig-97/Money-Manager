import { motion, useReducedMotion } from 'motion/react';
import { RemindersIcon } from '~/components/icons';
import { accentTagClasses, redTagClasses } from '~/components/payments';
import { cn } from '~/lib/cn';
import { useCycle, useReveal } from '../../../hooks';
import {
  cardClasses,
  featureBodyClasses,
  featureIconClasses,
  featureTitleClasses
} from '../../landingClasses';
import { EASE_OUT } from '../../landingMotion';
import { FeatureCard } from '../FeatureCard';

const tagClasses = 'ml-auto inline-flex h-6 items-center px-2 text-[11px]';

const REMINDERS = [
  { text: 'Interest added', dot: 'bg-accent', tag: 'New', tagClassName: accentTagClasses },
  {
    text: 'Car insurance renews',
    dot: 'bg-border-strong',
    tag: 'Coming up',
    tagClassName: 'text-muted'
  },
  { text: 'Netflix price rise', dot: 'bg-expense', tag: 'New', tagClassName: redTagClasses }
];

// The list turns this often while the card is on screen
const CYCLE_MS = 2800;

const rowClasses =
  'flex min-h-12 items-center gap-2.5 rounded-2xl bg-surface-2 px-3.5 py-2 text-[13px] font-bold whitespace-nowrap';

/* Reminders: the bell rings, and the list keeps turning, each reminder sliding up to the top in turn */
export const RemindersCard = ({ delay }: { delay: number }) => {
  const reduced = useReducedMotion();
  const { ref, shown } = useReveal<HTMLDivElement>();
  const first = useCycle({
    length: REMINDERS.length,
    intervalMs: CYCLE_MS,
    active: shown && !reduced
  });
  // All three, the one at the top changing each turn
  const visible = REMINDERS.map((_, offset) => REMINDERS[(first + offset) % REMINDERS.length]);

  return (
    <FeatureCard delay={delay} className={cn(cardClasses, 'col-span-2 p-[22px] md:p-8')}>
      <span className={featureIconClasses}>
        <RemindersIcon
          size={24}
          className="size-[22px] origin-[50%_8%] animate-landing-bell md:size-6"
        />
      </span>
      <h3 className={featureTitleClasses}>Reminders</h3>
      <p className={featureBodyClasses}>
        The bell shows what’s new and what’s coming up, so nothing catches you out.
      </p>
      <div ref={ref} aria-hidden="true" className="mt-[18px] flex flex-col gap-2 md:mt-[22px]">
        {visible.map(reminder => (
          <motion.div
            key={reminder.text}
            layout
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className={rowClasses}>
            <span className={cn('size-2 shrink-0 rounded-full', reminder.dot)} />
            {reminder.text}
            <span className={cn(reminder.tagClassName, tagClasses, 'font-bold')}>
              {reminder.tag}
            </span>
          </motion.div>
        ))}
      </div>
    </FeatureCard>
  );
};
