import { useMutation } from '@apollo/client/react';
import { removeFromBudget } from '~/graphql/cache';
import {
  BatchDeleteOneOffPaymentsDocument,
  BatchDeleteRecurringPaymentsDocument,
  MarkPaymentsPaidDocument,
  MarkPaymentsUnpaidDocument,
  SkipRecurringPaymentsDocument
} from '~/graphql/generated';
import { formatShortDate, startOfToday, toIsoDate } from '~/lib/dates';
import { formatMoney, roundPence } from '~/lib/format';
import { Payment, RecurringPayment, repeatsInCycle } from '~/lib/payments';
import { useDeletePaymentStore } from '~/state/deletePayment';
import { showErrorToast, showToast } from '~/state/toast';

/*
 * Each recurring payment with the date being paid or skipped: the one its schedule gives, not the
 * day it goes out after moving off a weekend. If that date's been dealt with already, the API
 * changes nothing, so sending it twice is safe. One with no date left has nothing to pay or skip.
 */
const datesToPay = (payments: readonly Payment[]) =>
  payments.flatMap(payment => {
    const date = payment.kind === 'recurring' ? (payment.movedFrom ?? payment.dueDate) : null;
    return date ? [{ recurringPaymentId: payment.id, nextDueDate: toIsoDate(date) }] : [];
  });

const idsOf = (payments: readonly Payment[], kind: Payment['kind']) =>
  payments.filter(payment => payment.kind === kind).map(payment => payment.id);

// "Netflix" for one payment, "3 payments" for more
const describe = (payments: readonly Payment[]) =>
  payments.length === 1 ? payments[0].name : `${payments.length} payments`;

/*
 * "· £20.00 off your balance" for a single payment, so it's clear where the money went. `amount` is
 * what actually moved, which is less than the payment for a debt's last payment.
 */
const balanceNote = (
  payments: readonly Payment[],
  { paid, amount }: { paid: boolean; amount?: number }
) => {
  // The balance already had it, so nothing moved
  if (payments.length !== 1 || amount === 0) return '';
  const [payment] = payments;
  const off = paid === (payment.type === 'EXPENSE');
  return ` · ${formatMoney(amount ?? payment.amount)} ${off ? 'off' : 'added to'} your balance`;
};

/* What paying it moved, which for a debt's last payment is less than the usual amount */
const movedBy = (payment: Payment) => {
  const change =
    payment.kind === 'oneOff' ? payment.balanceChange : payment.thisCycle.at(-1)?.balanceChange;
  return Math.abs(change ?? payment.amount);
};

/*
 * "· £203.60 off what you owe, after £41.40 interest": what paying a debt did to it, from its
 * balance before and after. Interest built up since the last payment goes on first.
 */
const debtNote = (payment: Payment, balanceAfter: number | undefined) => {
  if (payment.kind !== 'recurring' || !payment.debt || balanceAfter === undefined) return '';
  const change = roundPence(payment.debt.balance - balanceAfter);
  const interest = roundPence(payment.amount - change);
  const moved = `${formatMoney(Math.abs(change))} ${change >= 0 ? 'off' : 'added to'} what you owe`;
  return ` · ${moved}${interest > 0 ? `, after ${formatMoney(interest)} interest` : ''}`;
};

/* Paying, skipping and deleting payments, with a toast to say it's done. Each returns whether it worked. */
export const usePaymentActions = (budgetId: string) => {
  const [markPaid] = useMutation(MarkPaymentsPaidDocument);
  const [markUnpaid] = useMutation(MarkPaymentsUnpaidDocument);
  const [skipRecurring] = useMutation(SkipRecurringPaymentsDocument);
  const [deleteRecurring] = useMutation(BatchDeleteRecurringPaymentsDocument);
  const [deleteOneOffs] = useMutation(BatchDeleteOneOffPaymentsDocument);

  /*
   * Marks payments paid, taking them off the bank balance: a recurring payment has the date shown
   * paid and moves on to the one after, and a one-off is marked paid until payday, so it can be
   * undone. One-offs already paid are left out.
   */
  const pay = async (all: readonly Payment[]) => {
    const payments = all.filter(payment => payment.kind === 'recurring' || !payment.paidAt);
    if (!payments.length) return false;
    try {
      const { data } = await markPaid({
        variables: {
          input: {
            budgetId,
            recurringPayments: datesToPay(payments),
            oneOffPaymentIds: idsOf(payments, 'oneOff')
          }
        }
      });
      // A debt that payment cleared offers to go, as there's nothing left to pay
      const after = data?.markPaymentsPaid.changedRecurringPayments ?? [];
      const cleared = payments.filter(
        payment =>
          payment.kind === 'recurring' &&
          payment.debt &&
          after.find(updated => updated.id === payment.id)?.debt?.balance === 0
      );
      if (cleared.length === 1) showPaidOff(cleared[0]);
      else {
        const single = payments.length === 1 ? payments[0] : null;
        const debt = single
          ? debtNote(single, after.find(updated => updated.id === single.id)?.debt?.balance)
          : '';
        showToast({
          message: `${describe(payments)} marked as paid${balanceNote(payments, { paid: true })}${debt}`
        });
      }
      return true;
    } catch (error) {
      showErrorToast(error);
      return false;
    }
  };

  /*
   * Undoes a recurring payment's latest pay or skip this cycle, bringing those dates back, or makes
   * a paid one-off unpaid. Whatever paying took off the balance goes back on.
   */
  const undo = async (payment: Payment) => {
    const latestRecord = payment.kind === 'recurring' ? payment.thisCycle.at(-1) : undefined;
    const wasPaid =
      payment.kind === 'oneOff' ? Boolean(payment.paidAt) : latestRecord?.kind === 'paid';
    if (payment.kind === 'oneOff' ? !payment.paidAt : !payment.thisCycle.length) return false;
    try {
      await markUnpaid({
        variables: {
          input: {
            budgetId,
            // The pay or skip shown as the latest, so sending it again can't undo an earlier one
            recurringPayments: latestRecord
              ? [{ recurringPaymentId: payment.id, recordId: latestRecord.id }]
              : [],
            oneOffPaymentIds: payment.kind === 'oneOff' ? [payment.id] : []
          }
        }
      });
      showToast({
        message: wasPaid
          ? `${payment.name} marked as unpaid${balanceNote([payment], { paid: false, amount: movedBy(payment) })}`
          : `${payment.name} is no longer skipped`
      });
      return true;
    } catch (error) {
      showErrorToast(error);
      return false;
    }
  };

  /*
   * Skips a recurring payment's next date, or every date before `until` (the next payday) to skip
   * the rest of the cycle. The balance doesn't change.
   */
  const skip = async (payment: RecurringPayment, until?: Date) => {
    const recurringPayments = datesToPay([payment]);
    // Nothing left to skip once it has ended
    if (!recurringPayments.length) return false;
    try {
      await skipRecurring({
        variables: {
          input: {
            budgetId,
            recurringPayments,
            until: until ? toIsoDate(until) : undefined
          }
        }
      });
      const skipped = until
        ? 'for the rest of this cycle'
        : repeatsInCycle(payment) && payment.dueDate
          ? `for ${formatShortDate(payment.dueDate, startOfToday())}`
          : 'this cycle';
      // A debt's interest doesn't stop for a skipped payment
      showToast({
        message: `${payment.name} skipped ${skipped}${payment.debt ? ' · its interest still builds up until the next payment' : ''}`
      });
      return true;
    } catch (error) {
      showErrorToast(error);
      return false;
    }
  };

  const remove = async (
    payments: readonly Payment[],
    { historyKept = false }: { historyKept?: boolean } = {}
  ) => {
    if (!payments.length) return false;
    const recurring = idsOf(payments, 'recurring');
    const oneOffs = idsOf(payments, 'oneOff');
    try {
      await Promise.all([
        recurring.length
          ? deleteRecurring({
              variables: { ids: recurring },
              update: cache =>
                removeFromBudget(cache, {
                  budget: budgetId,
                  field: 'recurringPayments',
                  ids: recurring
                })
            })
          : null,
        oneOffs.length
          ? deleteOneOffs({
              variables: { ids: oneOffs },
              update: cache =>
                removeFromBudget(cache, {
                  budget: budgetId,
                  field: 'oneOffPayments',
                  ids: oneOffs
                })
            })
          : null
      ]);
      showToast({
        message: `Deleted ${describe(payments)}${historyKept ? ' · its history is kept' : ''}`
      });
      return true;
    } catch (error) {
      showErrorToast(error);
      return false;
    }
  };

  /*
   * A debt's been paid off: say so, and offer to delete it as there's nothing left to pay. Delete
   * asks first, as its history is the last of it.
   */
  const showPaidOff = (payment: Payment) =>
    showToast({
      message: `${payment.name} is paid off`,
      action: { label: 'Delete', onClick: () => useDeletePaymentStore.getState().ask(payment) }
    });

  return { pay, undo, skip, remove, showPaidOff };
};

export type PaymentActions = ReturnType<typeof usePaymentActions>;
