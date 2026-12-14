import { useSyncExternalStore } from 'react';

// Whether sections below the hero may reveal yet. Shared by every section and kept for the visit.

// The hero's text and cards have mostly arrived by now, so whatever is already on screen can
// follow them in. It doesn't wait for the underline under "payday." to finish drawing.
const HERO_SETTLE_MS = 800;
const SCROLL_EVENTS = ['wheel', 'touchmove', 'scroll'] as const;
// Keys that move down the page. Tab counts too, so keyboard users never focus a hidden button.
const SCROLL_KEYS = new Set(['ArrowDown', 'PageDown', 'End', ' ', 'Tab']);

let ready = false;
let settleTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const onKey = (event: KeyboardEvent) => {
  if (SCROLL_KEYS.has(event.key)) markReady();
};

const stopListening = () => {
  clearTimeout(settleTimer);
  SCROLL_EVENTS.forEach(type => window.removeEventListener(type, markReady, { capture: true }));
  window.removeEventListener('keydown', onKey);
};

function markReady() {
  if (ready) return;
  ready = true;
  stopListening();
  listeners.forEach(listener => listener());
}

const subscribe = (listener: () => void) => {
  if (!ready && listeners.size === 0) {
    settleTimer = setTimeout(markReady, HERO_SETTLE_MS);
    // Capture, so scrolling inside any element counts too
    SCROLL_EVENTS.forEach(type =>
      window.addEventListener(type, markReady, { capture: true, passive: true })
    );
    window.addEventListener('keydown', onKey);
    // Opened part way down, e.g. from a #features link or a restored scroll position
    if (window.scrollY > 0) queueMicrotask(markReady);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopListening();
  };
};

/*
 * True once the hero has settled or the visitor scrolls (wheel, touch, scrollbar, a scroll key or
 * Tab), whichever comes first. Sections wait for it and for being in view, so on a tall screen
 * whatever is on the first screen follows the hero in, and the rest reveals as it scrolls in.
 */
export const useCanReveal = () =>
  useSyncExternalStore(
    subscribe,
    () => ready,
    () => false
  );
