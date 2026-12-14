import { ComponentType } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { buttonVariants, PageLink } from '~/components/ui';
import { ROUTES } from '~/constants';
import { cn } from '~/lib/cn';
import { useReveal, useStepSequence } from '../../../hooks';
import { sheenClasses, wrapClasses } from '../../landingClasses';
import { RISE_IN } from '../../landingMotion';
import {
  AccountsPreview,
  ComingUpPreview,
  PaymentsPreview,
  PayPreview,
  ReviewPreview,
  StepRow
} from '../../steps';
import { SectionHeading } from '../SectionHeading';

// Setup's steps, each with a small example of it
const STEPS: { title: string; text: string; Preview: ComponentType<{ shown: boolean }> }[] = [
  {
    title: 'Pay',
    text: 'Weekly, fortnightly, four-weekly or monthly. Pick the last working day, a day of the week or a set date.',
    Preview: PayPreview
  },
  {
    title: 'Your accounts',
    text: 'Start with where you get paid, then add any savings. Use the balances your banking app shows today.',
    Preview: AccountsPreview
  },
  {
    title: 'Regular payments',
    text: 'Tap Rent, Council tax, Netflix and the rest, then set each amount and date. Income counts too.',
    Preview: PaymentsPreview
  },
  {
    title: 'Coming up',
    text: 'One-off payments due soon, like a birthday or a bill you already know about. Optional.',
    Preview: ComingUpPreview
  },
  {
    title: 'Review',
    text: 'Check it all looks right. You can change any of it later, then start your first cycle.',
    Preview: ReviewPreview
  }
];

/*
 * Setup's five steps as a vertical timeline. The heading reveals as it scrolls into view, then the
 * steps follow one at a time, the line drawing down from each number to the next.
 */
export const HowItWorks = () => {
  const reduced = useReducedMotion();
  const { ref: headingRef, shown: headingShown } = useReveal<HTMLDivElement>();
  const { revealed, markSeen } = useStepSequence({ count: STEPS.length, started: headingShown });

  return (
    <section id="how" className={cn(wrapClasses, 'pb-14 md:pt-6 md:pb-24')}>
      <motion.div
        ref={headingRef}
        initial={reduced ? false : 'hidden'}
        animate={headingShown ? 'shown' : 'hidden'}
        className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          eyebrow="How it works"
          title="Five steps, then one tap each payday."
          accentWords={['one', 'tap']}
        />
        <motion.div variants={RISE_IN} custom={0.8} className="hidden md:block">
          <PageLink
            page="register"
            to={ROUTES.register}
            className={buttonVariants({
              size: 'xl',
              className: cn(sheenClasses, 'px-[26px] font-bold')
            })}>
            Get started
          </PageLink>
        </motion.div>
      </motion.div>
      <ol aria-label="Setup steps" className="mt-6 flex flex-col gap-3.5 md:mt-11">
        {STEPS.map(({ title, text, Preview }, index) => (
          <StepRow
            key={title}
            index={index}
            title={title}
            text={text}
            preview={<Preview shown={index < revealed} />}
            shown={index < revealed}
            nextShown={index + 1 < revealed}
            isLast={index === STEPS.length - 1}
            onSeen={markSeen}
          />
        ))}
      </ol>
    </section>
  );
};
