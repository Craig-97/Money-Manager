import { SegmentedControl } from '../../../../ui';
import { PaymentForm } from '../../usePaymentForm';

/* Whether a new one-off has been paid already or is still to pay, at the top of its form */
export const PaidOrToPay = ({ form }: { form: PaymentForm }) => {
  const { values, set } = form;
  const income = values.type === 'INCOME';

  return (
    <SegmentedControl
      aria-label="Has it been paid?"
      value={values.paid ? 'paid' : 'toPay'}
      onValueChange={choice => set('paid', choice === 'paid')}
      options={[
        { value: 'paid', label: income ? 'Already received' : 'Already paid' },
        { value: 'toPay', label: income ? 'Still to come' : 'Still to pay' }
      ]}
      size="lg"
      fullWidth
    />
  );
};
