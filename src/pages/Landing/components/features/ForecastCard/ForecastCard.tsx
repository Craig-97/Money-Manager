import { motion } from 'motion/react';
import { ForecastIcon } from '~/components/icons';
import { cn } from '~/lib/cn';
import {
  cardClasses,
  featureBodyClasses,
  featureIconClasses,
  featureTitleClasses
} from '../../landingClasses';
import { DRAW, DRAW_LINE, FADE_IN, POP_IN } from '../../landingMotion';
import { FeatureCard } from '../FeatureCard';

const MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
// The balance over the next six months, in the chart's 300 × 130 box, ending top right
const LINE = 'M0 108 C 40 98, 60 104, 100 88 S 160 80, 200 60 S 260 34, 296 22';

/* Forecast: the balance line drawing out to April, with where it ends up */
export const ForecastCard = ({ delay }: { delay: number }) => (
  <FeatureCard
    delay={delay}
    className={cn(
      cardClasses,
      'col-span-2 flex flex-col gap-4 p-[22px] md:flex-row md:gap-7 md:p-8'
    )}>
    <div className="min-w-0 flex-1">
      <span className={featureIconClasses}>
        <ForecastIcon size={24} className="size-[22px] md:size-6" />
      </span>
      <h3 className={featureTitleClasses}>Forecast</h3>
      <p className={featureBodyClasses}>
        See where your balance is heading months ahead, with every bill and one-off
        <span className="hidden md:inline"> payment</span> accounted for.
      </p>
    </div>
    <div aria-hidden="true" className="flex flex-col gap-2 md:w-[260px] md:shrink-0 md:pt-3">
      <div className="relative h-[120px] md:h-auto md:flex-1">
        <svg
          viewBox="0 0 300 130"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible text-accent">
          <defs>
            <linearGradient id="landing-forecast" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.45" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" x2="300" y1="40" y2="40" strokeDasharray="3 6" className="stroke-border" />
          <line x1="0" x2="300" y1="85" y2="85" strokeDasharray="3 6" className="stroke-border" />
          <motion.path
            variants={FADE_IN}
            custom={1}
            d={`${LINE} V130 H0 Z`}
            fill="url(#landing-forecast)"
          />
          <motion.path
            variants={DRAW}
            custom={0.3}
            {...DRAW_LINE}
            d={LINE}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
        {/* Drawn in HTML so the stretched chart doesn't squash them */}
        <motion.span
          variants={POP_IN}
          custom={1.6}
          className="absolute top-[17%] left-[98.7%] size-3 -translate-1/2 rounded-full border-[3px] border-accent bg-white"
        />
        <motion.span
          variants={POP_IN}
          custom={1.75}
          className="absolute top-[17%] right-0 -translate-y-[calc(100%+12px)] rounded-lg bg-surface-2 px-2 py-1 num text-[11px] font-bold whitespace-nowrap">
          April · £5,880
        </motion.span>
      </div>
      <div className="flex justify-between text-[11px] font-bold text-muted">
        {MONTHS.map(month => (
          <span key={month}>{month}</span>
        ))}
      </div>
    </div>
  </FeatureCard>
);
