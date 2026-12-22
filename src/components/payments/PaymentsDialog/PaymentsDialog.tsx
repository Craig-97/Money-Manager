import { ArrowUp } from 'lucide-react';
import { InfoNote } from '../../feedback';
import { HistoryDialog } from '../../history';
import { Button } from '../../ui';
import { PaymentsList } from '../PaymentsList';
import { PaymentsTable } from '../PaymentsTable';
import { usePaymentsDialog } from './usePaymentsDialog';

/*
 * A recurring payment's payments, a debt's included: See payments from its view or its menu. A
 * debt's can have an overpayment logged from here.
 */
export const PaymentsDialog = () => {
  const dialog = usePaymentsDialog();
  if (!dialog) return null;

  return (
    <HistoryDialog
      dialog={dialog}
      name={dialog.payment.name}
      what="payments"
      emptyText="Nothing paid yet. Payments show here once you mark one as paid."
      table={<PaymentsTable dialog={dialog} />}
      list={<PaymentsList dialog={dialog} />}
      footer={
        dialog.logOverpayment ? (
          <>
            <span className="flex-1" />
            <Button variant="accent" onClick={dialog.logOverpayment}>
              <ArrowUp size={16} aria-hidden="true" />
              Log an overpayment
            </Button>
          </>
        ) : undefined
      }>
      {dialog.debt ? (
        <InfoNote>
          Balances after each payment are worked out from your APR. <b>Update balance</b> from a
          statement whenever you want them exact.
        </InfoNote>
      ) : (
        <InfoNote>
          Each payment keeps the amount it was when it was marked paid, so a price change shows
          where it happened.
        </InfoNote>
      )}
    </HistoryDialog>
  );
};
