import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

// The heading's words take this long to arrive before the first step shows
const HEADING_MS = 1100;
// Then each step follows the one before by this much
const STEP_GAP_MS = 320;

/*
 * How it works reveals its steps in order: none until the heading has finished, then one at a
 * time as each has scrolled into view. A step marks itself seen; `revealed` counts those shown.
 * Reduced motion shows them all at once.
 */
export const useStepSequence = ({ count, started }: { count: number; started: boolean }) => {
  const reduced = useReducedMotion();
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set());
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (!started || revealed >= count || !seen.has(revealed)) return;
    const timer = setTimeout(
      () => setRevealed(current => current + 1),
      revealed === 0 ? HEADING_MS : STEP_GAP_MS
    );
    return () => clearTimeout(timer);
  }, [started, revealed, count, seen]);

  const markSeen = (index: number) =>
    setSeen(current => (current.has(index) ? current : new Set(current).add(index)));

  return { revealed: reduced ? count : revealed, markSeen };
};
