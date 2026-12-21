import { motion, useReducedMotion } from 'motion/react';
import { BrandMark, buttonVariants, PageLink, sheenClasses } from '~/components/ui';
import { ROUTES } from '~/constants';
import { cn } from '~/lib/cn';
import { wrapClasses } from '../../landingClasses';
import { EASE_OUT } from '../../landingMotion';

const navLinkClasses =
  'hidden h-11 items-center rounded-full px-4 text-sm font-bold text-muted no-underline transition-colors hover:bg-hover hover:text-text md:inline-flex';

/*
 * Stays at the top as the page scrolls, blurring what passes under it, with just a hairline below.
 * Slides down on load. If its height changes, update the scroll padding in useSmoothScroll. The
 * negative scroll margin cancels that padding for its own links, so tabbing to them doesn't scroll.
 */
export const LandingHeader = () => {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: EASE_OUT }}
      className="sticky top-0 z-10 border-b border-border/60 bg-bg/95 backdrop-blur-md **:-scroll-mt-24">
      <header className={cn(wrapClasses, 'flex items-center justify-between gap-4 py-3 md:py-4')}>
        <a
          href="#top"
          className="inline-flex h-11 items-center gap-[9px] text-text no-underline md:gap-2.5">
          <BrandMark className="md:size-[34px]" />
          <span className="text-base font-extrabold tracking-[-0.02em] md:text-[17px]">
            Money Manager
          </span>
        </a>
        <nav aria-label="Main" className="flex items-center gap-1.5">
          <a className={navLinkClasses} href="#how">
            How it works
          </a>
          <a className={navLinkClasses} href="#features">
            Features
          </a>
          {/* An outlined button on mobile, a plain nav link on desktop */}
          <PageLink
            page="signIn"
            to={ROUTES.signIn}
            className="inline-flex h-11 items-center rounded-full border border-border bg-surface px-[18px] text-sm font-bold text-text no-underline transition-colors hover:bg-hover md:border-transparent md:bg-transparent md:px-4 md:text-muted md:hover:text-text">
            Sign in
          </PageLink>
          <PageLink
            page="register"
            to={ROUTES.register}
            className={buttonVariants({
              variant: 'accent',
              className: cn(sheenClasses, 'ml-1.5 hidden font-bold md:inline-flex')
            })}>
            Create account
          </PageLink>
        </nav>
      </header>
    </motion.div>
  );
};
