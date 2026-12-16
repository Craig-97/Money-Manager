import { useState } from 'react';
import { useBudget } from '~/hooks/useBudget';
import { usePaymentActions } from '~/hooks/usePaymentActions';
import { useDeletePaymentStore } from '~/state/deletePayment';
import { Modal, ModalActions } from '../../ui';

/*
 * Asked before a payment is deleted from the "paid off" message, so one stray tap doesn't remove
 * it. What it paid stays in the account history.
 */
export const DeletePaymentDialog = () => {
  const { budget } = useBudget();
  const actions = usePaymentActions(budget?.id ?? '');
  const { payment, open, close } = useDeletePaymentStore();
  const [deleting, setDeleting] = useState(false);
  if (!payment) return null;

  // Not while it's being deleted, so it can't look cancelled when it isn't
  const closeUnlessDeleting = () => {
    if (!deleting) close();
  };

  const confirm = async () => {
    if (!budget) return;
    setDeleting(true);
    const removed = await actions.remove([payment], { historyKept: true });
    setDeleting(false);
    if (removed) close();
  };

  return (
    <Modal
      open={open}
      onOpenChange={next => (next ? undefined : closeUnlessDeleting())}
      title={`Delete ${payment.name}?`}
      footer={
        <ModalActions
          cancel={{ label: 'Keep it', onClick: closeUnlessDeleting }}
          confirm={{
            label: 'Delete',
            onClick: () => void confirm(),
            loading: deleting,
            variant: 'danger'
          }}
        />
      }>
      <p className="text-sm leading-relaxed text-muted">
        It’s paid off, so it comes off your payments. What it paid stays in your account history, so
        your balances still add up.
      </p>
    </Modal>
  );
};
