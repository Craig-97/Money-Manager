import { KeyboardEvent, PointerEvent, useState } from 'react';

interface Options {
  // The chart's width in days
  days: number;
  // The last day with a figure
  last: number;
  // The day showing until one is picked
  start: number;
}

/*
 * The day a chart gives the figures for: the one under the pointer, or stepped to with the arrow
 * keys. Null until one is picked.
 */
export const useDayPicker = ({ days, last, start }: Options) => {
  const [picked, setPicked] = useState<number | null>(null);
  const show = (day: number) => setPicked(Math.min(last, Math.max(0, day)));
  const day = picked ?? start;

  const showAt = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width) show(Math.round(((event.clientX - box.left) / box.width) * days));
  };

  return {
    day,
    isPicked: picked !== null,
    handlers: {
      onPointerMove: showAt,
      onPointerDown: showAt,
      // Lifting a finger leaves the day tapped showing
      onPointerLeave: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== 'touch') setPicked(null);
      },
      // The touch became a scroll, so no day was picked
      onPointerCancel: () => setPicked(null),
      onBlur: () => setPicked(null),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const to = {
          ArrowLeft: day - 1,
          ArrowDown: day - 1,
          ArrowRight: day + 1,
          ArrowUp: day + 1,
          PageDown: day - 7,
          PageUp: day + 7,
          Home: 0,
          End: last
        }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        show(to);
      }
    }
  };
};
