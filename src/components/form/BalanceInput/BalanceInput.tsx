import { AmountInput, AmountInputProps } from '../AmountInput';
import { SignToggle } from '../SignToggle';

interface BalanceInputProps extends Omit<AmountInputProps, 'value' | 'onChange'> {
  value: string;
  onValueChange: (value: string) => void;
}

/* An account's balance, which can be below £0: an amount field with a ± to make it overdrawn */
export const BalanceInput = ({ value, onValueChange, suffix, ...props }: BalanceInputProps) => (
  <AmountInput
    {...props}
    value={value}
    onChange={event => onValueChange(event.target.value)}
    suffix={
      <>
        <SignToggle value={value} onChange={onValueChange} />
        {suffix}
      </>
    }
  />
);
