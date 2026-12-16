import { create } from 'zustand';
import { Payment } from '~/lib/payments';

interface DeletePaymentState {
  // The payment being asked about. Closing leaves it, so the dialog keeps its words while it
  // animates away.
  payment: Payment | null;
  open: boolean;
  ask: (payment: Payment) => void;
  close: () => void;
}

/*
 * "Delete this payment?" for a payment that was offered for deletion from a toast, such as a debt
 * that's just been paid off. It lives in the app shell, so it can open from anywhere.
 */
export const useDeletePaymentStore = create<DeletePaymentState>()(set => ({
  payment: null,
  open: false,
  ask: payment => set({ payment, open: true }),
  close: () => set({ open: false })
}));
