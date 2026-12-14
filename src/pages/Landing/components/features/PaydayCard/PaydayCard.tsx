import { motion } from 'motion/react';
import { CheckIcon, PaydayIcon } from '~/components/icons';
import { cn } from '~/lib/cn';
import { featureBodyClasses, featureIconClasses, featureTitleClasses } from '../../landingClasses';
import { POP_IN, SLIDE_IN } from '../../landingMotion';
import { FeatureCard } from '../FeatureCard';

const PAYDAY_STEPS = [
  { label: 'Check what’s gone out', value: '2 accounts', isMoney: false },
  { label: 'Confirm where you get paid', value: '£12,765.00', isMoney: true },
  { label: 'Your other accounts', value: 'Savings', isMoney: false }
];

/*
 * Payday cycles, the big accent card: a ring sweeping round the cycle, and the payday checklist
 * ticking itself off.
 */
export const PaydayCard = ({ delay }: { delay: number }) => (
  <FeatureCard
    delay={delay}
    className="relative col-span-2 flex flex-col overflow-hidden rounded-3xl bg-hero-bg p-6 text-hero-text md:rounded-[28px] md:p-8 min-[67.5rem]:row-span-2">
    <div
      aria-hidden="true"
      className="absolute -right-20 -bottom-[100px] size-60 animate-landing-drift rounded-full bg-hero-chip md:right-auto md:-bottom-[120px] md:-left-[100px] md:size-80"
    />
    <span className={cn(featureIconClasses, 'relative bg-hero-chip text-hero-text')}>
      <PaydayIcon size={24} className="size-[22px] md:size-6" />
    </span>
    <h3 className={cn(featureTitleClasses, 'relative')}>Payday cycles</h3>
    <p className={cn(featureBodyClasses, 'relative text-hero-muted')}>
      Your money runs from payday to payday, not the 1st to the 31st. Each payday we check what has
      gone out of each account, confirm where you get paid and start the next cycle. Weekends and
      bank holidays are handled.
    </p>
    <div
      aria-hidden="true"
      className="relative mt-[18px] flex flex-wrap items-center gap-5 md:mt-auto md:pt-7">
      <div className="relative mx-auto size-[132px] shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" strokeWidth="9" className="stroke-hero-chip" />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="0"
            className="animate-landing-sweep stroke-hero-text"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="num text-[34px] leading-none font-extrabold tracking-[-0.04em]">28</span>
          <span className="mt-1 text-[11px] font-bold text-hero-muted">days to go</span>
        </div>
      </div>
      <div className="flex min-w-[240px] flex-1 flex-col gap-2 rounded-[18px] bg-surface p-3.5 text-text shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] md:rounded-[22px] md:p-[18px]">
        <div className="mb-1.5 hidden items-center gap-3 md:flex">
          <span className="inline-flex size-10 items-center justify-center rounded-[14px] bg-accent text-on-accent">
            <PaydayIcon size={20} />
          </span>
          <div>
            <p className="text-[17px] font-extrabold tracking-[-0.02em]">It’s payday</p>
            <p className="text-xs font-semibold text-muted">
              Friday 30 October · <span className="num text-income">+£3,600.00</span>
            </p>
          </div>
        </div>
        {PAYDAY_STEPS.map((step, index) => (
          <motion.div
            key={step.label}
            variants={SLIDE_IN}
            custom={0.4 + index * 0.15}
            className="flex min-h-10 items-center gap-2.5 rounded-xl bg-surface-2 px-3 py-2 text-[13px] font-bold md:min-h-11 md:rounded-[14px] md:px-3.5">
            <motion.span
              variants={POP_IN}
              custom={0.6 + index * 0.15}
              className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-md bg-accent text-on-accent md:size-5 md:rounded-[7px]">
              <CheckIcon size={11} strokeWidth={4} />
            </motion.span>
            {step.label}
            <span className={cn('ml-auto', step.isMoney ? 'num' : 'text-muted')}>{step.value}</span>
          </motion.div>
        ))}
      </div>
    </div>
  </FeatureCard>
);
