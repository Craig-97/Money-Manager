import { MotionConfig } from 'motion/react';
import {
  Features,
  HowItWorks,
  LandingBackdrop,
  LandingFooter,
  LandingHeader,
  LandingHero,
  StartBand
} from './components';
import { useSmoothScroll } from './hooks';

/*
 * The signed-out home page. Its motion follows the visitor's reduced-motion setting, and its
 * in-page links scroll smoothly.
 */
export const Landing = () => {
  useSmoothScroll();

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative isolate overflow-x-clip">
        <LandingBackdrop />
        <LandingHeader />
        <main>
          <LandingHero />
          <HowItWorks />
          <Features />
          <StartBand />
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
};
