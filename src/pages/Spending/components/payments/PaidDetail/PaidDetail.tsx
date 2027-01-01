import { Repeat } from 'lucide-react';
import { categoryLabel, FREQUENCY_LABELS, intoText } from '~/lib/payments';
import { PaidPayment } from '../../../spendingModel';

interface PaidDetailProps {
  payment: PaidPayment;
  // Whether columns give the type and category, so this line leaves them out
  hasColumns?: boolean;
}

/*
 * The line under a payment's name: where it went ("Into Cash ISA") or its category, then anything
 * else worth knowing, as "Subscriptions · Annually". Nothing when the columns say it all.
 */
export const PaidDetail = ({ payment, hasColumns = false }: PaidDetailProps) => {
  const details = [
    intoText(payment) ?? (hasColumns ? null : categoryLabel(payment.category)),
    payment.yearly && payment.frequency ? FREQUENCY_LABELS[payment.frequency] : null,
    payment.overpayment ? 'Overpayment' : null,
    payment.counts === 'notInTotals' ? 'Not in totals' : null
  ].filter(Boolean);
  if (!details.length) return null;

  return (
    <span className="mt-0.5 flex items-center gap-[5px] text-xs font-medium text-muted">
      {payment.kind === 'recurring' && !hasColumns ? (
        <Repeat size={12} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
      ) : null}
      <span>{details.join(' · ')}</span>
    </span>
  );
};
