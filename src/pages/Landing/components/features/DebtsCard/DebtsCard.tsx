import { motion } from 'motion/react';
import { DebtsIcon } from '~/components/icons';
import { cn } from '~/lib/cn';
import {
  cardClasses,
  featureBodyClasses,
  featureIconClasses,
  featureTitleClasses
} from '../../landingClasses';
import { GROW_X } from '../../landingMotion';
import { FeatureCard } from '../FeatureCard';

// How much of each debt is paid off so far
const DEBTS = [
  { name: 'Card', payoff: 'Paid off Jun', paid: '72%' },
  { name: 'Car loan', payoff: 'Paid off 2028', paid: '38%' }
];

/* Debts: each debt's payoff bar growing towards the month it's cleared */
export const DebtsCard = ({ delay }: { delay: number }) => (
  <FeatureCard
    delay={delay}
    className={cn(cardClasses, 'col-span-2 p-[22px] md:p-8 min-[67.5rem]:col-span-1')}>
    <span className={featureIconClasses}>
      <DebtsIcon size={24} className="size-[22px] md:size-6" />
    </span>
    <h3 className={featureTitleClasses}>Debts</h3>
    <p className={featureBodyClasses}>
      Add loans and cards with their APR. Interest is worked out daily, and your payoff plan shows
      when each one is paid off.
    </p>
    <div aria-hidden="true" className="mt-[18px] flex flex-col gap-3 md:mt-[22px]">
      {DEBTS.map((debt, index) => (
        <div key={debt.name}>
          <div className="flex justify-between text-xs font-bold">
            <span>{debt.name}</span>
            <span className="text-muted">{debt.payoff}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-track">
            <motion.div
              variants={GROW_X}
              custom={0.4 + index * 0.25}
              className="h-full origin-left rounded-full bg-accent"
              style={{ width: debt.paid }}
            />
          </div>
        </div>
      ))}
    </div>
  </FeatureCard>
);
