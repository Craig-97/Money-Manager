import { motion } from 'motion/react';
import { AccountsIcon } from '~/components/icons';
import { cn } from '~/lib/cn';
import {
  cardClasses,
  featureBodyClasses,
  featureIconClasses,
  featureTitleClasses
} from '../../landingClasses';
import { GROW_X, POP_IN } from '../../landingMotion';
import { FeatureCard } from '../FeatureCard';

// What you have, split by where it is, and what you owe
const SPLIT = [
  { label: 'Current', width: '46%', colour: 'bg-accent' },
  { label: 'Savings', width: '38%', colour: 'bg-income' },
  { label: 'Owed', width: '16%', colour: 'bg-expense' }
];

/* Accounts: a bar splitting current, savings and owed, with savings interest popping in */
export const AccountsCard = ({ delay }: { delay: number }) => (
  <FeatureCard
    delay={delay}
    className={cn(cardClasses, 'col-span-2 p-[22px] md:p-8 min-[67.5rem]:col-span-1')}>
    <span className={featureIconClasses}>
      <AccountsIcon size={24} className="size-[22px] md:size-6" />
    </span>
    <h3 className={featureTitleClasses}>Accounts</h3>
    <p className={featureBodyClasses}>
      Keep your current account and savings together. Savings interest is added for you, and you see
      everything you have after what you owe.
    </p>
    <div aria-hidden="true" className="mt-[18px] md:mt-[22px]">
      <div className="flex h-3 gap-1">
        {SPLIT.map((part, index) => (
          <motion.span
            key={part.label}
            variants={GROW_X}
            custom={0.3 + index * 0.2}
            className={cn('origin-left rounded-full', part.colour)}
            style={{ width: part.width }}
          />
        ))}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold text-muted">
        <span>Current</span>
        <span className="inline-flex items-center gap-1.5">
          Savings
          <motion.span
            variants={POP_IN}
            custom={1.1}
            className="rounded-full bg-income-bg px-1.5 py-0.5 num text-[11px] text-income">
            +£18.42
          </motion.span>
        </span>
        <span>Owed</span>
      </div>
    </div>
  </FeatureCard>
);
