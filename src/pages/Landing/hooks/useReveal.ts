import { useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { useCanReveal } from './useCanReveal';

/*
 * Whether a block below the hero should show: once the block has come a little way up into the
 * screen and the hero has settled or the visitor has scrolled (see useCanReveal), so on a tall
 * screen what's already in view follows the hero in. It stays shown after that. Reduced motion
 * shows it at once.
 * `motionProps` drive the block and the shared variants of its pieces (see landingMotion).
 */
export const useReveal = <T extends Element>() => {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const canReveal = useCanReveal();
  const reduced = useReducedMotion();

  const shown = Boolean(reduced) || (inView && canReveal);

  return {
    ref,
    shown,
    motionProps: {
      initial: reduced ? false : 'hidden',
      animate: shown ? 'shown' : 'hidden'
    } as const
  };
};
