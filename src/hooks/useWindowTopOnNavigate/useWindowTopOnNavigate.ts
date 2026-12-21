import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/*
 * The signed-out pages scroll the window, which keeps its position from page to page. A link to
 * another page starts that page at its top, before it paints. Back and forward are left to the
 * browser, which returns to where you were (or, with reduced motion and a section in the address,
 * to that section). Signed-in pages scroll inside the app shell instead (see
 * useScrollTopOnNavigate).
 */
export const useWindowTopOnNavigate = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const lastPathname = useRef(pathname);

  useLayoutEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    // Instant even when leaving the landing page, whose own links glide
    if (navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, navigationType]);
};
