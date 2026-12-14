import { useSyncExternalStore } from 'react';

// Whether the visitor has scrolled the page yet. Shared by every section and kept for the visit.

const SCROLL_EVENTS = ['wheel', 'touchmove', 'scroll'] as const;
// Keys that move down the page. Tab counts too, so keyboard users never focus a hidden button.
const SCROLL_KEYS = new Set(['ArrowDown', 'PageDown', 'End', ' ', 'Tab']);

let scrolled = false;
const listeners = new Set<() => void>();

const onKey = (event: KeyboardEvent) => {
  if (SCROLL_KEYS.has(event.key)) markScrolled();
};

const stopListening = () => {
  SCROLL_EVENTS.forEach(type => window.removeEventListener(type, markScrolled, { capture: true }));
  window.removeEventListener('keydown', onKey);
};

function markScrolled() {
  if (scrolled) return;
  scrolled = true;
  stopListening();
  listeners.forEach(listener => listener());
}

const subscribe = (listener: () => void) => {
  if (!scrolled && listeners.size === 0) {
    // Capture, so scrolling inside any element counts too
    SCROLL_EVENTS.forEach(type =>
      window.addEventListener(type, markScrolled, { capture: true, passive: true })
    );
    window.addEventListener('keydown', onKey);
    // Opened part way down, e.g. from a #features link or a restored scroll position
    if (window.scrollY > 0) queueMicrotask(markScrolled);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopListening();
  };
};

/*
 * True once the visitor scrolls (wheel, touch, scrollbar, a scroll key or Tab). Sections below the
 * hero wait for it, so nothing there animates in on load, even on a tall screen.
 */
export const useHasScrolled = () =>
  useSyncExternalStore(
    subscribe,
    () => scrolled,
    () => false
  );
