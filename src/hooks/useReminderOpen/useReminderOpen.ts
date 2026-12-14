import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '~/constants';
import { Payment } from '~/lib/payments';
import { Reminder } from '~/lib/reminders';
import { useAccountQuickStore } from '~/state/accountQuick';
import { useNoteDialogStore } from '~/state/noteDialog';
import { usePaymentDialogStore } from '~/state/paymentDialog';
import { usePaymentActions } from '../usePaymentActions';

export interface ReminderOpen {
  label: string;
  run: () => void;
  // While what it does is being saved, e.g. marking a payment paid: a spinner and this in its place
  loading?: boolean;
  loadingText?: string;
  // A second thing to do, e.g. the note about a renewal beside updating it
  also?: { label: string; run: () => void } | null;
}

/*
 * What to do about a reminder, if anything: pay a payment, update a renewal (as the dashboard's
 * alert does), open the note it's about, start the new cycle on the dashboard, or update an old
 * balance. A renewal with a note about it offers the note as well.
 */
export const useReminderOpen = (budgetId: string) => {
  const navigate = useNavigate();
  const openPayment = usePaymentDialogStore(s => s.openEdit);
  const openNote = useNoteDialogStore(s => s.openEdit);
  const openQuick = useAccountQuickStore(s => s.openFor);
  const { pay } = usePaymentActions(budgetId);
  // The payment being marked paid, by id, so only its reminder shows it saving
  const [paying, setPaying] = useState<string | null>(null);
  const markPaid = async (payment: Payment) => {
    setPaying(payment.id);
    await pay([payment]);
    setPaying(null);
  };

  return (reminder: Reminder): ReminderOpen | null => {
    const { payment } = reminder;
    const editPayment = (label: string) =>
      payment ? { label, run: () => openPayment(payment.kind, { paymentId: payment.id }) } : null;
    const note = reminder.note ?? reminder.paymentNote;
    const noteOpen = note ? { label: 'Open note', run: () => openNote(note.id) } : null;

    switch (reminder.kind) {
      case 'due':
      case 'overdue':
        return payment
          ? {
              label: 'Mark as paid',
              run: () => void markPaid(payment),
              loading: paying === payment.id,
              loadingText: 'Marking as paid…'
            }
          : null;
      case 'renewal': {
        const update = editPayment('Update');
        return update ? { ...update, also: noteOpen } : noteOpen;
      }
      case 'renewed': {
        const next = editPayment('Set next renewal');
        return next ? { ...next, also: noteOpen } : noteOpen;
      }
      case 'rateEnds':
      case 'rateEnded':
        return editPayment('Update rate');
      case 'note':
        return noteOpen;
      case 'payday':
        return reminder.awaitingStart
          ? { label: 'Open dashboard', run: () => void navigate(ROUTES.dashboard) }
          : null;
      case 'interest':
        return null;
      case 'interestAdded':
      case 'balance': {
        const { account } = reminder;
        return account
          ? {
              label: 'Update balance',
              run: () => openQuick('balance', { accountId: account.id })
            }
          : null;
      }
    }
  };
};
