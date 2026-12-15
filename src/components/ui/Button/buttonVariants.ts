import { cn } from '~/lib/cn';

// From the design's .btn classes
const VARIANTS = {
  default: 'border-border bg-surface text-text hover:border-border-strong hover:bg-hover',
  accent: 'border-transparent bg-accent text-on-accent hover:brightness-110',
  solid: 'border-transparent bg-pill-active-bg text-pill-active-text hover:brightness-[.92]',
  danger: 'border-transparent bg-expense-bg text-expense hover:border-expense',
  // The red "Delete" in dialog footers
  dangerGhost: 'border-transparent bg-transparent text-expense hover:bg-expense-bg',
  ghost: 'border-transparent bg-transparent text-muted hover:bg-hover hover:text-text',
  // On the accent hero panels
  inverse: 'border-transparent bg-hero-text text-hero-bg hover:brightness-95',
  onHero: 'border-white/40 bg-transparent text-hero-text hover:bg-hero-chip'
} as const;

const SIZES = {
  md: 'h-11 px-[18px] text-sm',
  lg: 'h-12 px-5 text-sm',
  xl: 'h-[54px] px-[22px] text-[15px] font-bold'
} as const;

// Lifts and brightens a button on hover while a soft light sweeps slowly across it. No glow, and
// nothing while it's disabled or loading.
export const sheenClasses =
  'group relative isolate overflow-hidden transition-[background-color,border-color,color,filter,translate,scale] duration-300 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.97] after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:-translate-x-[120%] after:bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.22)_50%,transparent_65%)] hover:after:translate-x-[120%] hover:after:transition-[translate] hover:after:duration-[1.4s] hover:after:ease-[cubic-bezier(0.45,0,0.25,1)] disabled:hover:translate-y-0 disabled:hover:after:-translate-x-[120%]';

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

/* Button classes, also used to style links as buttons */
export const buttonVariants = ({
  variant = 'default',
  size = 'md',
  className
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) =>
  cn(
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border leading-none font-semibold whitespace-nowrap no-underline transition-[background-color,border-color,color,filter] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:brightness-100',
    VARIANTS[variant],
    SIZES[size],
    className
  );
