import { Fragment } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRightIcon, CalendarIcon, CheckIcon } from '~/components/icons';
import { buttonVariants, PageLink } from '~/components/ui';
import { ROUTES } from '~/constants';
import { cn } from '~/lib/cn';
import { eyebrowClasses, sheenClasses, wrapClasses } from '../../landingClasses';
import { DRAW_LINE, EASE_OUT } from '../../landingMotion';
import { HeroDemo } from '../HeroDemo';

const POINTS = ['Sign up with just your email', 'Set up in a few minutes', 'Phone and desktop'];

// The headline's words before "payday.", which gets the pen underline
const WORDS = ['Know', "what's", 'left', 'before'];
const WORD_START = 0.15;
const WORD_STAGGER = 0.07;
// The pen stroke draws once "payday." has nearly arrived
const PEN_START = 1.1;

const ctaClasses = cn(sheenClasses, 'w-full font-bold md:w-auto md:px-[26px]');

export const LandingHero = () => {
  const reduced = useReducedMotion();

  // Each headline word fades in from a blur, a little after the one before
  const word = (index: number) =>
    ({
      initial: reduced ? false : { opacity: 0, filter: 'blur(12px)', y: '0.3em' },
      animate: { opacity: 1, filter: 'blur(0px)', y: 0 },
      transition: { duration: 1.1, ease: EASE_OUT, delay: WORD_START + index * WORD_STAGGER }
    }) as const;

  // The rest of the hero text rises in after the headline
  const rise = (delay: number) =>
    ({
      initial: reduced ? false : { opacity: 0, y: 26 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.9, ease: EASE_OUT, delay }
    }) as const;

  return (
    <section
      className={cn(
        wrapClasses,
        'grid items-center gap-7 pt-7 pb-14 md:pt-12 md:pb-24 min-[67.5rem]:grid-cols-2 min-[67.5rem]:gap-14'
      )}>
      <div className="flex flex-col pt-3 md:pt-0">
        <motion.span {...rise(0)} className={eyebrowClasses}>
          <CalendarIcon size={16} className="size-[15px] md:size-4" />
          Budgeting from payday to payday
        </motion.span>
        <h1 className="mt-[18px] text-[44px] leading-[1.02] font-extrabold tracking-[-0.05em] md:mt-[22px] md:text-[72px] md:leading-none">
          {WORDS.map((text, index) => (
            <Fragment key={text}>
              <motion.span {...word(index)} className="inline-block">
                {text}
              </motion.span>{' '}
            </Fragment>
          ))}
          <span className="relative inline-block">
            <motion.span {...word(WORDS.length)} className="inline-block">
              payday.
            </motion.span>
            <svg
              aria-hidden="true"
              viewBox="0 0 300 20"
              preserveAspectRatio="none"
              className="absolute -bottom-2.5 left-0 h-4 w-full overflow-visible text-accent">
              <motion.path
                d="M4 14 C 80 2, 200 2, 296 10"
                fill="none"
                stroke="currentColor"
                strokeWidth={6}
                strokeLinecap="round"
                {...DRAW_LINE}
                initial={reduced ? false : { strokeDashoffset: 1, opacity: 0 }}
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                transition={{
                  strokeDashoffset: { duration: 1, ease: [0.65, 0, 0.35, 1], delay: PEN_START },
                  opacity: { duration: 0.01, delay: PEN_START }
                }}
              />
            </svg>
          </span>
        </h1>
        <motion.p
          {...rise(0.6)}
          className="mt-[18px] max-w-[520px] text-base leading-[1.6] font-medium text-muted md:mt-[22px] md:text-[19px]">
          Money Manager tracks your balance, bills, savings and debts from one payday to the next,
          so you always know what's actually spare.
        </motion.p>
        <motion.div
          {...rise(0.75)}
          className="mt-6 flex flex-col gap-2.5 md:mt-[34px] md:flex-row md:flex-wrap md:gap-3">
          <PageLink
            page="register"
            to={ROUTES.register}
            className={buttonVariants({ variant: 'accent', size: 'xl', className: ctaClasses })}>
            Create account
            <ArrowRightIcon
              size={18}
              className="hidden transition-transform duration-300 group-hover:translate-x-1 md:block"
            />
          </PageLink>
          <PageLink
            page="signIn"
            to={ROUTES.signIn}
            className={buttonVariants({ size: 'xl', className: ctaClasses })}>
            Sign in
          </PageLink>
        </motion.div>
        <motion.ul
          {...rise(0.9)}
          className="mt-8 hidden flex-wrap gap-5 text-sm font-semibold text-muted md:flex">
          {POINTS.map(point => (
            <li key={point} className="inline-flex items-center gap-2">
              <CheckIcon size={16} strokeWidth={2.75} className="text-income" />
              {point}
            </li>
          ))}
        </motion.ul>
      </div>

      <HeroDemo />
    </section>
  );
};
