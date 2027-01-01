import { KeyboardEvent, PointerEvent, useState } from 'react';

interface Options {
  // The chart's width in points, counting from 0
  width: number;
  // The last point with a figure
  last: number;
  // The point showing until one is picked
  start: number;
  // How many Page Up and Page Down move by
  page: number;
}

/*
 * The point a chart gives the figures for: the one under the pointer, or stepped to with the arrow
 * keys. Null until one is picked.
 */
export const usePointPicker = ({ width, last, start, page }: Options) => {
  const [picked, setPicked] = useState<number | null>(null);
  const show = (point: number) => setPicked(Math.min(last, Math.max(0, point)));
  const point = picked ?? start;

  const showAt = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width) show(Math.round(((event.clientX - box.left) / box.width) * width));
  };

  return {
    point,
    isPicked: picked !== null,
    handlers: {
      onPointerMove: showAt,
      onPointerDown: showAt,
      // Lifting a finger leaves the point tapped showing
      onPointerLeave: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== 'touch') setPicked(null);
      },
      // The touch became a scroll, so nothing was picked
      onPointerCancel: () => setPicked(null),
      onBlur: () => setPicked(null),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        const to = {
          ArrowLeft: point - 1,
          ArrowDown: point - 1,
          ArrowRight: point + 1,
          ArrowUp: point + 1,
          PageDown: point - page,
          PageUp: point + page,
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
