import { cn } from '~/lib/cn';
import { formatMoney } from '~/lib/format';
import { HistoryList } from '../../history';
import { DateBox } from '../../ui';
import { PaymentsDialogModel } from '../PaymentsDialog/usePaymentsDialog';

interface PaymentsListProps {
  dialog: PaymentsDialogModel;
}

/*
 * A phone's version of a payment's history, for the payments sheet: newest first and by month, led
 * by the next one due, each in a row rather than the desktop's columns. Older years add below.
 */
export const PaymentsList = ({ dialog }: PaymentsListProps) => (
  <HistoryList months={dialog.allMonths} history={dialog.history} olderLabel="Show older payments">
    {entry => (
      <>
        <DateBox date={entry.date} top="weekday" accent={entry.kind === 'due'} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-bold">
            {entry.kind === 'due' ? entry.detail : entry.label}
          </span>
          {entry.kind === 'due' || !entry.detail ? null : (
            <span className="text-xs font-medium text-muted">{entry.detail}</span>
          )}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-0.5">
          <span
            className={cn(
              'num text-[15px] font-extrabold',
              dialog.isGreen(entry) && 'text-income'
            )}>
            {entry.amount === null ? '—' : formatMoney(entry.amount)}
          </span>
          {entry.undoable ? (
            <button
              type="button"
              onClick={() => dialog.undoOverpayment(entry.id)}
              className="-mr-2 cursor-pointer rounded-full px-2 py-1 text-xs font-bold text-accent-text hover:bg-hover">
              Undo
            </button>
          ) : null}
        </span>
      </>
    )}
  </HistoryList>
);
