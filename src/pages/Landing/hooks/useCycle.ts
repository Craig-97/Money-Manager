import { useEffect, useState } from 'react';

/* Steps through `length` items, one every `intervalMs` while active, wrapping round at the end */
export const useCycle = ({
  length,
  intervalMs,
  active
}: {
  length: number;
  intervalMs: number;
  active: boolean;
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setIndex(current => (current + 1) % length), intervalMs);
    return () => clearInterval(timer);
  }, [active, length, intervalMs]);

  return index;
};
