import { Transition } from 'motion/react';

// Shared motion for the landing page's sections

/* Content rising into view as it scrolls in */
export const REVEAL_SPRING = {
  type: 'spring',
  bounce: 0,
  visualDuration: 0.6
} satisfies Transition;

/* Small pieces popping in with a little overshoot: step numbers, ticks, pills */
export const POP_SPRING = {
  type: 'spring',
  bounce: 0.35,
  visualDuration: 0.45
} satisfies Transition;

/* Fades, slides and lines drawing: quick to start, slow to settle */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/* How far a block rises as it reveals, in pixels */
export const REVEAL_DISTANCE = 28;
