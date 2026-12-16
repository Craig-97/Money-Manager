import { useSyncExternalStore } from 'react';
import { startOfToday } from '~/lib/dates';

// Just after midnight, so the new day has certainly started when the timer fires
const MIDNIGHT_MARGIN_MS = 1000;

const listeners = new Set<() => void>();
let current = startOfToday();
let timer: ReturnType<typeof setTimeout> | undefined;

/* Today's date, kept as the same object until the day changes so renders see a stable value */
const getToday = () => {
  const now = startOfToday();
  if (now.getTime() !== current.getTime()) current = now;
  return current;
};

const notify = () => {
  getToday();
  listeners.forEach(listener => listener());
};

const scheduleMidnight = () => {
  clearTimeout(timer);
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  timer = setTimeout(
    () => {
      notify();
      scheduleMidnight();
    },
    nextMidnight.getTime() - now.getTime() + MIDNIGHT_MARGIN_MS
  );
};

// A sleeping laptop or a background tab delays timers, so coming back to the tab checks again
const onVisible = () => {
  if (document.visibilityState !== 'visible') return;
  notify();
  scheduleMidnight();
};

const subscribe = (listener: () => void) => {
  if (listeners.size === 0) {
    document.addEventListener('visibilitychange', onVisible);
    scheduleMidnight();
  }
  listeners.add(listener);
  // The day may have changed between rendering and subscribing
  listener();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      document.removeEventListener('visibilitychange', onVisible);
      clearTimeout(timer);
    }
  };
};

/*
 * Today's date (midnight, the device's day). One shared source, so every component agrees on the day
 * and an app left open overnight moves to the next day without a reload.
 */
export const useToday = () => useSyncExternalStore(subscribe, getToday);
