import { Repeat } from 'lucide-react';
import { categoryLabel, FREQUENCY_LABELS, intoText } from '~/lib/payments';
import { PaidPayment } from '../../../spendingModel';

/* The line under a payment's name: "Subscriptions · Yearly", "Savings · Into Cash ISA" */
export const PaidDetail = ({ payment }: { payment: PaidPayment }) => {
  const details = [
    categoryLabel(payment.category),
    payment.yearly && payment.frequency ? FREQUENCY_LABELS[payment.frequency] : null,
    payment.overpayment ? 'Overpayment' : null,
    intoText(payment),
    payment.counts === 'notInTotals' ? 'Not in totals' : null
  ].filter(Boolean);

  return (
    <span className="mt-0.5 flex items-center gap-[5px] text-xs font-medium text-muted">
      {payment.kind === 'recurring' ? (
        <Repeat size={12} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
      ) : null}
      <span>{details.join(' · ')}</span>
    </span>
  );
};
