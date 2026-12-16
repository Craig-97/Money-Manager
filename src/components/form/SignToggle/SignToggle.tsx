import { cn } from '~/lib/cn';
import { isOverdrawnInput, toggleBalanceSign } from '~/lib/format';

interface SignToggleProps {
  // The balance as typed, which the button flips between above and below £0
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

/*
 * The ± in a balance field: a phone's number keypad often has no minus key, so this is how an
 * overdrawn balance is typed there. Pressed while the balance is below £0.
 */
export const SignToggle = ({ value, onChange, className }: SignToggleProps) => (
  <button
    type="button"
    aria-label="Overdrawn"
    aria-pressed={isOverdrawnInput(value)}
    title="Overdrawn (below £0)"
    // Keeps the focus, and a phone's keypad, in the field
    onMouseDown={event => event.preventDefault()}
    onClick={() => onChange(toggleBalanceSign(value))}
    className={cn(
      'inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-base leading-none font-extrabold text-muted transition-colors hover:bg-hover hover:text-text',
      'aria-pressed:border-transparent aria-pressed:bg-expense-bg aria-pressed:text-expense',
      className
    )}>
    <span aria-hidden="true">±</span>
  </button>
);
