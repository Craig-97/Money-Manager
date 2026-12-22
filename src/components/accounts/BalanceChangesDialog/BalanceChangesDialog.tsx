import { Account } from '~/lib/accounts';
import { InfoNote } from '../../feedback';
import { HistoryDialog } from '../../history';
import { BalanceChangesList } from '../BalanceChangesList';
import { BalanceChangesTable } from '../BalanceChangesTable';
import { useBalanceChangesDialog } from './useBalanceChangesDialog';

interface BalanceChangesDialogProps {
  accounts: readonly Account[];
  today: Date;
}

/*
 * What moved a savings account's balance: interest added, money moved in and out, and balances typed
 * in, with the balance after each. Laid out as a payment's history is.
 */
export const BalanceChangesDialog = ({ accounts, today }: BalanceChangesDialogProps) => {
  const dialog = useBalanceChangesDialog({ accounts, today });
  if (!dialog) return null;

  return (
    <HistoryDialog
      dialog={dialog}
      name={dialog.account.name}
      what="balance changes"
      emptyText="No changes yet. Interest and money moved in or out show here as they happen."
      table={<BalanceChangesTable dialog={dialog} />}
      list={<BalanceChangesList dialog={dialog} />}>
      <InfoNote>
        Balances between updates follow your payments and the interest worked out for you.{' '}
        <b>Update balance</b> from your bank whenever you want them exact.
      </InfoNote>
    </HistoryDialog>
  );
};
