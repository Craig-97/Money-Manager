import { ChevronRight } from 'lucide-react';
import { DebtProgress } from '~/components/debts';
import { PaymentIcon } from '~/components/payments';
import { MobileListRow } from '~/components/table';
import { aprText, clearedText, DebtPayment, paidOffShare, paymentText } from '~/lib/debts';
import { formatMoney } from '~/lib/format';
import { rateUntilText } from '~/lib/payments';
import { useDebtViewStore } from '~/state/debtView';

interface MobileDebtRowProps {
  debt: DebtPayment;
  clearedIn: number | null | undefined;
  today: Date;
}

/*
 * One debt: what's left, how far it's paid off, its rate and payment, and when it clears. Tapping it
 * opens its view, as a sheet.
 */
export const MobileDebtRow = ({ debt, clearedIn, today }: MobileDebtRowProps) => {
  const openView = useDebtViewStore(s => s.openFor);
  return (
    <MobileListRow
      as="button"
      type="button"
      aria-haspopup="dialog"
      onClick={() => openView(debt.id)}
      className="min-h-[76px] w-full cursor-pointer py-2 text-left text-text">
      <PaymentIcon payment={debt} className="size-10 rounded-[13px] text-[15px]" />
      <span className="flex min-w-0 grow flex-col gap-1.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="min-w-0 text-[15px] font-bold [overflow-wrap:anywhere]">
            {debt.name}
          </span>
          <span className="num text-[15px] font-extrabold">
            {formatMoney(debt.debt.balance, { whole: true })}
          </span>
        </span>
        <DebtProgress share={paidOffShare(debt)} />
        <span className="flex items-center justify-between gap-2 text-xs font-medium text-muted">
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {debt.debt.apr ? aprText(debt.debt.apr) : 'No interest'}
            {debt.debt.rateEndsOn ? ` ${rateUntilText(debt.debt.rateEndsOn)}` : ''} ·{' '}
            {paymentText(debt)}
          </span>
          <span className="shrink-0 font-semibold">{clearedText(clearedIn, today)}</span>
        </span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-faint" aria-hidden="true" />
    </MobileListRow>
  );
};
