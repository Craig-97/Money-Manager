import { PaymentType } from '~/graphql/generated';
import { FREQUENCIES, FREQUENCY_LABELS } from '~/lib/payments';
import { Ends } from './usePaymentForm';
import { SegmentedOption } from '../../ui';

// The choices the payment form offers

export const FREQUENCY_OPTIONS = FREQUENCIES.map(value => ({
  value,
  label: FREQUENCY_LABELS[value]
}));

export const ENDS_OPTIONS: SegmentedOption<Ends>[] = [
  { value: 'keep', label: 'Keeps going' },
  { value: 'renew', label: 'Renews' },
  { value: 'stop', label: 'Stops' }
];

export const TYPES: { value: PaymentType; label: string; dot: string }[] = [
  { value: 'EXPENSE', label: 'Expense', dot: 'bg-expense' },
  { value: 'INCOME', label: 'Income', dot: 'bg-income' }
];
