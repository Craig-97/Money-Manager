import { ComponentProps } from 'react';
import { cn } from '~/lib/cn';
import { Spinner } from '../Spinner';
import { ButtonSize, ButtonVariant, buttonVariants } from './buttonVariants';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /*
   * While what it does is being saved it shows a spinner and takes no presses, keeping its colour
   * and width: the spinner takes its icon's place, or with no icon stands in for its label
   */
  loading?: boolean;
}

export const Button = ({
  variant,
  size,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={buttonVariants({
      variant,
      size,
      // Dimmed a little to show it takes no presses, but less than disabled, as it isn't unavailable
      className: cn(
        loading && 'group/busy relative disabled:cursor-wait disabled:opacity-85',
        className
      )
    })}
    {...props}>
    {loading ? (
      <>
        {/* Centred over the label, or in the icon's place when there is one */}
        <Spinner className="absolute inset-0 m-auto size-4 border-2 group-has-[>span>svg]/busy:static group-has-[>span>svg]/busy:m-0" />
        {/* Laid out as if unwrapped. Without an icon the label goes see-through, so it still
            holds the width and names the button. */}
        <span className="contents text-transparent group-has-[>span>svg]/busy:text-inherit [&>svg]:hidden">
          {children}
        </span>
      </>
    ) : (
      children
    )}
  </button>
);
