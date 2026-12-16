import { initialValues, PaymentFormValues } from './paymentFormValues';
import { TODAY } from '~/test/dates';

/* A blank recurring payment form with some values set, for the pure helpers' tests */
export const recurringValues = (overrides: Partial<PaymentFormValues> = {}): PaymentFormValues => ({
  ...initialValues({ kind: 'recurring', payment: undefined, today: TODAY }),
  name: 'Netflix',
  amount: '9.99',
  first: '2026-10-05',
  ...overrides
});
