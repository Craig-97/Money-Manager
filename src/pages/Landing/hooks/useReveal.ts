import { useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { useHasScrolled } from './useHasScrolled';

/*
 * Whether a block below the hero should show: once the visitor has scrolled and the block has come
 * a little way up into the screen. It stays shown after that. Reduced motion shows it at once.
 */
export const useReveal = <T extends Element>() => {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const scrolled = useHasScrolled();
  const reduced = useReducedMotion();

  return { ref, shown: Boolean(reduced) || (inView && scrolled) };
};
