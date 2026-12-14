import { Transition, Variants } from 'motion/react';

// Shared motion for the landing page's sections

/* Content rising into view as it scrolls in */
const REVEAL_SPRING = {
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
const REVEAL_DISTANCE = 28;

/*
 * Variants a revealed block hands down to its pieces: give the block
 * animate={shown ? 'shown' : 'hidden'} and each piece one of these, with `custom` as its delay in
 * seconds after the block shows.
 */
export const RISE_IN = {
  hidden: { opacity: 0, y: REVEAL_DISTANCE },
  shown: (delay = 0) => ({ opacity: 1, y: 0, transition: { ...REVEAL_SPRING, delay } })
} satisfies Variants;

export const SLIDE_IN = {
  hidden: { opacity: 0, x: -14 },
  shown: (delay = 0) => ({ opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE_OUT, delay } })
} satisfies Variants;

export const POP_IN = {
  hidden: { opacity: 0, scale: 0.6 },
  shown: (delay = 0) => ({ opacity: 1, scale: 1, transition: { ...POP_SPRING, delay } })
} satisfies Variants;

// Bars growing from their left edge (give them origin-left)
export const GROW_X = {
  hidden: { scaleX: 0 },
  shown: (delay = 0) => ({ scaleX: 1, transition: { duration: 1, ease: EASE_OUT, delay } })
} satisfies Variants;

// A heading's words fading in from a blur
export const BLUR_IN = {
  hidden: { opacity: 0, filter: 'blur(10px)', y: 18 },
  shown: (delay = 0) => ({
    opacity: 1,
    filter: 'blur(0px)',
    y: 0,
    transition: { duration: 0.8, ease: EASE_OUT, delay }
  })
} satisfies Variants;

/*
 * Lines drawing along their length: spread DRAW_LINE on the path. The dash is the whole line with a
 * longer gap after it, so the pattern never starts again at the far end, where a round cap would
 * show as a dot. Hidden until it starts, as a line of no length still shows its caps.
 */
export const DRAW_LINE = { pathLength: 1, strokeDasharray: '1 2' } as const;

export const DRAW = {
  hidden: { strokeDashoffset: 1, opacity: 0 },
  shown: (delay = 0) => ({
    strokeDashoffset: 0,
    opacity: 1,
    transition: {
      strokeDashoffset: { duration: 1.6, ease: EASE_OUT, delay },
      opacity: { duration: 0.01, delay }
    }
  })
} satisfies Variants;

export const FADE_IN = {
  hidden: { opacity: 0 },
  shown: (delay = 0) => ({ opacity: 1, transition: { duration: 0.8, ease: EASE_OUT, delay } })
} satisfies Variants;

/*
 * Props for a hero piece rising in on load, `delay` seconds after the page shows. The hero is on
 * screen at once, so it doesn't wait for a scroll. Reduced motion shows it in place.
 */
export const riseOnLoad = ({
  delay,
  reduced,
  duration = 0.9
}: {
  delay: number;
  reduced: boolean | null;
  duration?: number;
}) =>
  ({
    initial: reduced ? false : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration, ease: EASE_OUT, delay }
  }) as const;
