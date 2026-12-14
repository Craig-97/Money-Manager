/*
 * One continuous backdrop behind the whole landing page, header and footer included: a soft light
 * from the top, a slow-drifting accent haze top right, a faint accent haze at the bottom and film
 * grain. Built from the theme's text and accent colours, so it suits dark and light.
 */
export const LandingBackdrop = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    <div className="absolute inset-x-0 top-0 h-[1100px] bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,color-mix(in_srgb,var(--text)_6%,transparent),transparent_70%)]" />
    <div className="absolute top-[120px] right-[4%] size-[620px] animate-landing-haze rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_14%,transparent),transparent)]" />
    <div className="absolute inset-x-0 bottom-0 h-[900px] bg-[radial-gradient(ellipse_60%_70%_at_50%_100%,color-mix(in_srgb,var(--accent)_9%,transparent),transparent_70%)]" />
    <svg className="absolute inset-0 size-full opacity-[0.06]">
      <filter id="landing-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves={2}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#landing-grain)" />
    </svg>
  </div>
);
