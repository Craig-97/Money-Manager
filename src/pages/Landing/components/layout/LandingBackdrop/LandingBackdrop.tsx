import { PageBackdrop } from '~/components/ui';

/*
 * One continuous backdrop behind the whole landing page, header and footer included: the page
 * backdrop's light and grain, plus a slow-drifting accent haze top right and a faint one at the
 * bottom.
 */
export const LandingBackdrop = () => (
  <PageBackdrop>
    <div className="absolute top-[120px] right-[4%] size-[620px] animate-landing-haze rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_14%,transparent),transparent)]" />
    <div className="absolute inset-x-0 bottom-0 h-[900px] bg-[radial-gradient(ellipse_60%_70%_at_50%_100%,color-mix(in_srgb,var(--accent)_9%,transparent),transparent_70%)]" />
  </PageBackdrop>
);
