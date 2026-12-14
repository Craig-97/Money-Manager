// Shared classes for the landing page's sections

// The page's centred column
export const wrapClasses = 'mx-auto w-full max-w-[1240px] px-4 md:px-10';

// The small accent label above a heading, e.g. "How it works"
export const eyebrowClasses =
  'inline-flex h-8 items-center gap-2 self-start rounded-full bg-accent-soft pr-3 pl-2.5 text-xs font-bold text-accent-text md:h-[34px] md:pr-3.5 md:text-[13px]';

export const h2Classes =
  'text-[30px] leading-[1.08] font-extrabold tracking-[-0.045em] md:text-[44px] md:leading-[1.05]';

export const cardClasses = 'rounded-3xl border border-border bg-surface md:rounded-[28px]';

export const featureIconClasses =
  'inline-flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent-text md:size-12';

export const featureTitleClasses =
  'mt-3.5 text-[19px] font-extrabold tracking-[-0.03em] md:mt-[18px] md:text-[22px]';

export const featureBodyClasses =
  'mt-1.5 max-w-[440px] text-sm leading-[1.55] font-medium text-muted md:mt-2 md:text-[15px]';

// The landing's buttons lift and brighten on hover while a soft sheen sweeps across them
export const sheenClasses =
  'group relative isolate overflow-hidden transition-[background-color,border-color,color,filter,translate,scale] duration-300 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.97] after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:-translate-x-[120%] after:bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.22)_50%,transparent_65%)] hover:after:translate-x-[120%] hover:after:transition-[translate] hover:after:duration-[1.4s] hover:after:ease-[cubic-bezier(0.45,0,0.25,1)]';

// The small example beside each of How it works' steps
export const previewClasses = 'h-28 rounded-2xl bg-bg p-2.5 text-[11px] font-bold';

// A row or chip inside a step's example
export const previewRowClasses = 'rounded-[9px] bg-surface-2';
