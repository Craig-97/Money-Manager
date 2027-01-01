import { useToday } from '~/hooks/useToday';
import { cn } from '~/lib/cn';
import { nextAmountDue } from '~/lib/debts';
import { formatPayment } from '~/lib/format';
import { isInTotals, movesTo, Payment } from '~/lib/payments';
import { Tooltip } from '../../../ui';

interface PaymentAmountProps {
  payment: Payment;
  className?: string;
  // Without the hover card, where there's no hover; the line under the name says it instead
  hint?: boolean;
}

/*
 * A row's amount: red going out, green coming in. One the totals leave out is grey, and hover or
 * focus says why: money moving between two accounts that count, or an account that's kept out.
 */
export const PaymentAmount = ({ payment, className, hint = true }: PaymentAmountProps) => {
  const today = useToday();
  const explained = !isInTotals(payment) && hint;
  const amount = (
    <span
      tabIndex={explained ? 0 : undefined}
      className={cn(
        'num font-extrabold',
        !isInTotals(payment)
          ? cn('text-muted', hint && 'cursor-help rounded-md')
          : payment.signedAmount < 0
            ? 'text-expense'
            : 'text-income',
        className
      )}>
      {/* What the next payment takes: a debt's last one is less than its usual amount */}
      {formatPayment(Math.sign(payment.signedAmount) * nextAmountDue(payment, today))}
    </span>
  );
  if (!explained) return amount;
  return (
    <Tooltip
      side="top"
      tone="card"
      label={
        payment.keptOut ? (
          <>
            <span className="font-bold">
              {payment.type === 'INCOME' ? 'Goes into' : 'Comes out of'} {payment.keptOut}
            </span>
            <span>Kept out of free to spend, so it isn&apos;t in the totals</span>
          </>
        ) : (
          <>
            <span className="font-bold">Moves to {movesTo(payment)}</span>
            <span>Both accounts count, so it isn&apos;t in the totals</span>
          </>
        )
      }>
      {amount}
    </Tooltip>
  );
};
