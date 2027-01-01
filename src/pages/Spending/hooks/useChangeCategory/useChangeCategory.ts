import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { PaymentCategory, UpdatePaidCategoryDocument } from '~/graphql/generated';
import { categoryLabel } from '~/lib/payments';
import { PaidPayment, SpendingCycle } from '~/lib/spending';
import { showErrorToast, showToast } from '~/state/toast';
import { sameOneOffs } from '../../spendingModel';

interface Changing {
  payment: PaidPayment;
  // The other one-offs like it
  others: PaidPayment[];
}

/*
 * Change category for a payment already paid. Picking one saves it, for a one-off with the others
 * like it unless they're left out. A recurring payment has one category, so the API changes
 * everything it's paid.
 */
export const useChangeCategory = (cycles: readonly SpendingCycle[]) => {
  const [update] = useMutation(UpdatePaidCategoryDocument);
  // As it was when opened, and still there once closed, so the dialog keeps its contents while it
  // animates away
  const [changing, setChanging] = useState<Changing | null>(null);
  const [open, setOpen] = useState(false);
  const [withOthers, setWithOthers] = useState(true);
  // The one being saved
  const [picked, setPicked] = useState<PaymentCategory | null>(null);
  const [saving, setSaving] = useState(false);

  const close = () => setOpen(false);

  const pick = async (category: PaymentCategory) => {
    if (!changing || saving) return;
    const { payment, others } = changing;
    if (category === payment.category) {
      close();
      return;
    }
    const payments = [payment, ...(withOthers ? others : [])];
    setPicked(category);
    setSaving(true);
    try {
      await update({ variables: { ids: payments.map(({ id }) => id), category } });
      close();
      const what =
        payments.length > 1 ? `${payments.length} ${payment.name} payments` : payment.name;
      showToast({ message: `${what} moved to ${categoryLabel(category)}` });
    } catch (error) {
      setPicked(null);
      showErrorToast(error);
    } finally {
      setSaving(false);
    }
  };

  return {
    open,
    payment: changing?.payment ?? null,
    others: changing?.others.length ?? 0,
    // The category showing as chosen
    category: picked ?? changing?.payment.category,
    withOthers,
    setWithOthers,
    openFor: (payment: PaidPayment) => {
      if (saving) return;
      setChanging({ payment, others: sameOneOffs(cycles, payment) });
      setWithOthers(true);
      setPicked(null);
      setOpen(true);
    },
    close,
    pick: (category: PaymentCategory) => void pick(category)
  };
};

export type ChangeCategory = ReturnType<typeof useChangeCategory>;
