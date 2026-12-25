import { FieldHint } from '../../../../form';
import { ChangePreview } from '../../../../ui';
import { PaymentForm } from '../../usePaymentForm';

/* What saving a paid one-off's new amount, type or account does to the balance, or why it stays */
export const BalanceCorrection = ({ form }: { form: PaymentForm }) => {
  if (!form.correction) return null;
  const { changes, stays } = form.correction;

  return (
    <>
      {changes.map(({ id, name, before, after }) => (
        <ChangePreview key={id} label={name} before={before} after={after} />
      ))}
      {stays ? <FieldHint>{stays}</FieldHint> : null}
    </>
  );
};
