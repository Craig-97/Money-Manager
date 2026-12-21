import { useEffect } from 'react';

// Tailwind classes for the page's root element. Reduced motion keeps the jump. The padding stops
// sections landing under the sticky header.
const SMOOTH_SCROLL_CLASSES = ['motion-safe:scroll-smooth', 'scroll-pt-21', 'md:scroll-pt-24'];

/*
 * While the landing page is open, its in-page links (How it works, Features, back to the top)
 * glide to their section rather than jumping, and stop below the header. Only this page: other
 * pages keep instant scrolling, so route changes still start at the top straight away.
 */
export const useSmoothScroll = () => {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add(...SMOOTH_SCROLL_CLASSES);
    return () => root.classList.remove(...SMOOTH_SCROLL_CLASSES);
  }, []);
};
