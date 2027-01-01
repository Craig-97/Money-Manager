import { cn } from '~/lib/cn';
import { formatPayment } from '~/lib/format';
import { signed } from '~/lib/payments';
import { PaidPayment } from '../../../spendingModel';

const COLOURS: Record<PaidPayment['counts'], string> = {
  spent: 'text-expense',
  in: 'text-income',
  saved: 'text-muted',
  notInTotals: 'text-muted',
  notRecorded: 'text-muted'
};

/* What was paid: red going out, green coming in, grey when it isn't counted as either */
export const PaidAmount = ({ payment }: { payment: PaidPayment }) => {
  const { counts, amount, type, estimated } = payment;
  if (counts === 'notRecorded') {
    return <span className="text-[13px] font-semibold text-muted">Not recorded</span>;
  }
  return (
    <span className={cn('num text-[15px] font-extrabold whitespace-nowrap', COLOURS[counts])}>
      {estimated ? <span className="text-xs font-semibold text-muted">About </span> : null}
      {formatPayment(signed(amount, type))}
    </span>
  );
};
