import { History } from 'lucide-react';
import { motion } from 'motion/react';
import { redTagClasses } from '~/components/payments';
import { LetterIcon } from '~/components/ui';
import { cn } from '~/lib/cn';
import { logoIconUrl, readLogoInput } from '~/lib/icons';
import {
  cardClasses,
  featureBodyClasses,
  featureIconClasses,
  featureTitleClasses
} from '../../landingClasses';
import { POP_IN, SLIDE_IN } from '../../landingMotion';
import { FeatureCard } from '../FeatureCard';

// The example rows show Netflix's own logo, as a payment with one does
const NETFLIX_LOGO = logoIconUrl(readLogoInput('netflix.com'));

const MONTHS = ['October', 'September', 'August'];

const rowClasses =
  'flex min-h-12 items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2 text-[13px] font-bold whitespace-nowrap';

/*
 * Payment history: Netflix's last three payments. October's amount flips between the old and new
 * price beside its price rise tag (reduced motion shows the new price).
 */
export const HistoryCard = ({ delay }: { delay: number }) => (
  <FeatureCard delay={delay} className={cn(cardClasses, 'col-span-2 p-[22px] md:p-8')}>
    <span className={featureIconClasses}>
      <History size={24} className="size-[22px] md:size-6" />
    </span>
    <h3 className={featureTitleClasses}>Payment history</h3>
    <p className={featureBodyClasses}>
      Tick several off at once, add a note, and use See payments to look back at what you paid,
      including price rises.
    </p>
    <div aria-hidden="true" className="mt-[18px] flex flex-col gap-2 md:mt-[22px]">
      {MONTHS.map((month, index) => (
        <motion.div
          key={month}
          variants={SLIDE_IN}
          custom={0.35 + index * 0.15}
          className={rowClasses}>
          <LetterIcon
            letter="N"
            iconUrl={NETFLIX_LOGO}
            className="size-8 rounded-[10px] text-sm"
            letterClassName="bg-expense-bg text-expense"
          />
          {month}
          {index === 0 ? (
            <>
              <span className="ml-auto inline-block h-[1.4em] overflow-hidden num leading-[1.4em]">
                <span className="flex animate-landing-flip flex-col motion-reduce:[transform:translateY(-50%)]">
                  <span>£10.99</span>
                  <span>£12.99</span>
                </span>
              </span>
              <motion.span
                variants={POP_IN}
                custom={0.9}
                className={cn(redTagClasses, 'h-6 px-2 text-[11px]')}>
                Price rise
              </motion.span>
            </>
          ) : (
            <span className="ml-auto num text-muted">£10.99</span>
          )}
        </motion.div>
      ))}
    </div>
  </FeatureCard>
);
