import { useEffect } from 'react';

/*
 * Opening the landing page at a section's link, e.g. /#features, goes straight to that section. The
 * page shows too late for the browser to do it. Only on opening: links clicked on the page are the
 * browser's, so they glide (see useSmoothScroll). Call it after useSmoothScroll, whose padding
 * keeps the section below the header.
 */
export const useOpenAtSection = () => {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);
};
