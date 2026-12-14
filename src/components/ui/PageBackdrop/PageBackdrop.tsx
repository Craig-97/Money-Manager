import { ReactNode } from 'react';

interface PageBackdropProps {
  // More layers drawn over the light and under the grain, e.g. the landing's accent haze
  children?: ReactNode;
}

/*
 * A backdrop for a whole page: a soft light from the top centre and film grain. Built from the
 * theme's text colour, so it suits dark and light. Give its parent `relative isolate`.
 */
export const PageBackdrop = ({ children }: PageBackdropProps) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    <div className="absolute inset-x-0 top-0 h-[1100px] bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,color-mix(in_srgb,var(--text)_6%,transparent),transparent_70%)]" />
    {children}
    <svg className="absolute inset-0 size-full opacity-[0.06]">
      <filter id="page-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves={2}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#page-grain)" />
    </svg>
  </div>
);
