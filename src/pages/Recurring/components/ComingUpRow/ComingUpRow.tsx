import { ReactNode } from 'react';
import { PaymentIcon } from '~/components/payments';
import { RecurringPayment } from '~/lib/payments';
import { usePaymentDialogStore } from '~/state/paymentDialog';

interface ComingUpRowProps {
  payment: RecurringPayment;
  // Under its name
  line: string;
  // At the end: its amount, or how long until it renews
  children: ReactNode;
}

/* A payment due or renewing soon, opening it to check */
export const ComingUpRow = ({ payment, line, children }: ComingUpRowProps) => {
  const openEdit = usePaymentDialogStore(s => s.openEdit);

  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => openEdit('recurring', { paymentId: payment.id })}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl px-1.5 py-1.5 text-left transition-colors hover:bg-hover">
        <PaymentIcon payment={payment} className="size-9 rounded-xl text-sm" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold [overflow-wrap:anywhere]">{payment.name}</span>
          <span className="block text-xs font-medium text-muted">{line}</span>
        </span>
        {children}
      </button>
    </li>
  );
};
