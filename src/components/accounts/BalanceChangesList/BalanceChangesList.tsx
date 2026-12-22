import { cn } from '~/lib/cn';
import { HistoryList } from '../../history';
import { DateBox } from '../../ui';
import { balanceAfterText, changeColour, changeText } from '../balanceChangeParts';
import { BalanceChangesDialogModel } from '../BalanceChangesDialog/useBalanceChangesDialog';

interface BalanceChangesListProps {
  dialog: BalanceChangesDialogModel;
}

/*
 * A phone's version of an account's balance changes: newest first and by month, each in a row with
 * what it was and the balance after under it. Older years add below.
 */
export const BalanceChangesList = ({ dialog }: BalanceChangesListProps) => (
  <HistoryList months={dialog.allMonths} history={dialog.history} olderLabel="Show older changes">
    {change => (
      <>
        <DateBox date={change.date} top="weekday" accent={change.kind === 'DUE'} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-bold">{change.label}</span>
          <span className="text-xs font-medium text-muted">
            {[change.note, `${balanceAfterText(change)} after`].filter(Boolean).join(' · ')}
          </span>
        </span>
        <span className={cn('shrink-0 num text-[15px] font-extrabold', changeColour(change))}>
          {changeText(change)}
        </span>
      </>
    )}
  </HistoryList>
);
