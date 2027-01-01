import { useMatch } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { ROUTES } from '~/constants';
import { useAccountDialogStore } from '~/state/accountDialog';
import { useNoteDialogStore } from '~/state/noteDialog';
import { usePaymentDialogStore } from '~/state/paymentDialog';
import { useReminderChooserStore } from '~/state/reminderChooser';

interface AddAction {
  label: string;
  // Opens a dialog: the note dialog, or the payment one
  open: () => void;
}

/*
 * What the mobile nav's add button adds: what the page is about on Recurring, Debts, Notes and
 * Accounts, a one-off on Spending, a note with a date or a recurring payment on Reminders, otherwise it asks which kind of
 * payment.
 */
export const useAddAction = (): AddAction => {
  const { openChooser, openAdd, openAddDebt } = usePaymentDialogStore(
    useShallow(s => ({
      openChooser: s.openChooser,
      openAdd: s.openAdd,
      openAddDebt: s.openAddDebt
    }))
  );
  const openNote = useNoteDialogStore(s => s.openNew);
  const openAddAccount = useAccountDialogStore(s => s.openAdd);
  const openReminderChooser = useReminderChooserStore(s => s.show);
  const onReminders = useMatch(ROUTES.reminders) !== null;
  const onRecurring = useMatch(ROUTES.recurring) !== null;
  const onSpending = useMatch(ROUTES.spending) !== null;
  // A debt's own page too
  const onDebts = useMatch({ path: ROUTES.debts, end: false }) !== null;
  const onNotes = useMatch(ROUTES.notes) !== null;
  const onAccounts = useMatch(ROUTES.accounts) !== null;

  if (onNotes) return { label: 'Add note', open: openNote };
  if (onAccounts) return { label: 'Add savings account', open: openAddAccount };
  if (onReminders) return { label: 'Add a reminder', open: openReminderChooser };
  if (onRecurring) {
    return { label: 'Add recurring payment', open: () => openAdd('recurring') };
  }
  if (onSpending) return { label: 'Add one-off payment', open: () => openAdd('oneOff') };
  if (onDebts) return { label: 'Add a debt', open: openAddDebt };
  return { label: 'Add payment', open: openChooser };
};
